import Ionicons from "@expo/vector-icons/Ionicons";
import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, Linking, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { AppHeader } from "@/components/AppHeader";
import { ProductTile } from "@/components/ProductTile";
import { ReportSheet } from "@/components/ReportSheet";
import { VerifiedBadge } from "@/components/VerifiedBadge";
import { colors, font } from "@/constants/brand";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { api } from "@/lib/api";
import { formatMoney } from "@/lib/format";
import { confirmBlock, showActions, type ReportTarget } from "@/lib/moderation";
import type { DeliveryArea, PageResult, Product, ProductReview } from "@/lib/types";

function Stars({ value, onPick }: { value: number; onPick?: (star: number) => void }) {
  return (
    <View style={styles.stars}>
      {[1, 2, 3, 4, 5].map((star) => {
        const mark = <Text style={[styles.star, star <= value ? styles.starOn : styles.starOff]}>★</Text>;
        if (!onPick) return <View key={star}>{mark}</View>;
        return <Pressable key={star} onPress={() => onPick(star)} accessibilityLabel={`${star} stars`}>{mark}</Pressable>;
      })}
    </View>
  );
}

function whatsappHref(number: string, productName: string) {
  let digits = number.replace(/\D/g, "");
  if (digits.startsWith("0")) digits = `256${digits.slice(1)}`;
  else if (digits.length === 9) digits = `256${digits}`;
  const text = encodeURIComponent(`Hello, I am interested in ${productName} on Lensh.`);
  return `https://wa.me/${digits}?text=${text}`;
}

function when(value: string | null) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  return `${day}-${month}-${date.getFullYear()}`;
}

export default function ProductScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { token } = useAuth();
  const { addItem, startBuyNow } = useCart();
  const [product, setProduct] = useState<Product | null>(null);
  const [size, setSize] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [areas, setAreas] = useState<DeliveryArea[]>([]);
  const [areaId, setAreaId] = useState("");
  const [areaOpen, setAreaOpen] = useState(false);
  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [myStars, setMyStars] = useState(0);
  const [comment, setComment] = useState("");
  const [reviewError, setReviewError] = useState("");
  const [reviewSaved, setReviewSaved] = useState(false);
  const [savingReview, setSavingReview] = useState(false);
  const [related, setRelated] = useState<Product[]>([]);
  const [reportTarget, setReportTarget] = useState<ReportTarget | null>(null);

  useEffect(() => {
    if (!id) return;
    api<{ data: Product }>(`/products/${id}`)
      .then((result) => setProduct(result.data))
      .catch((err) => setError(err instanceof Error ? err.message : "Could not open this product"));
    api<{ data: DeliveryArea[] }>("/delivery-areas")
      .then((result) => setAreas(result.data || []))
      .catch(() => setAreas([]));
    loadReviews();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, token]);

  useEffect(() => {
    if (!product?.category || !id) return;
    api<PageResult<Product>>(`/products?category=${encodeURIComponent(product.category)}&pageSize=12`, { token })
      .then((result) => setRelated((result.data || []).filter((item) => item.id !== id).slice(0, 6)))
      .catch(() => setRelated([]));
  }, [product?.category, id, token]);

  useEffect(() => {
    if (!token || !id) return;
    api<{ data: { stars: number; comment: string } }>(`/product-ratings/mine?productId=${encodeURIComponent(id)}`, { token })
      .then((result) => {
        setMyStars(result.data.stars || 0);
      })
      .catch(() => undefined);
  }, [id, token]);

  async function loadReviews() {
    if (!id) return;
    try {
      const result = await api<{ data: ProductReview[] }>(`/product-ratings?productId=${encodeURIComponent(String(id))}`, { token });
      setReviews(result.data || []);
    } catch {
      setReviews([]);
    }
  }

  function needLogin() {
    if (token) return false;
    router.push("/login");
    return true;
  }

  function listingMenu() {
    if (!product) return;
    showActions("This listing", [
      { label: "Report listing", onPress: () => setReportTarget({ type: "product", id: product.id, label: product.name }) },
      { label: "Block seller", destructive: true, onPress: blockSeller },
    ]);
  }

  async function blockSeller() {
    if (!product || needLogin() || !token) return;
    const blocked = await confirmBlock(token, product.sellerName || "this seller", { productId: product.id }, "their listings or shop");
    if (blocked) router.back();
  }

  function reviewMenu(review: ProductReview) {
    showActions(review.reviewerName ? `Review by ${review.reviewerName}` : "This review", [
      { label: "Report review", onPress: () => setReportTarget({ type: "review", id: review.id, label: review.comment || `${review.stars} star rating` }) },
      {
        label: "Block user",
        destructive: true,
        onPress: async () => {
          if (needLogin() || !token) return;
          if (await confirmBlock(token, review.reviewerName || "this user", { reviewId: review.id }, "their reviews")) loadReviews();
        },
      },
    ]);
  }

  function qty() {
    const parsed = Math.max(1, Math.round(Number(quantity) || 1));
    return product ? Math.min(parsed, Math.max(product.stock, 1)) : parsed;
  }

  function chosenSize() {
    if (product?.sizes?.length && !size) {
      setError("Choose a size");
      return null;
    }
    setError("");
    return size;
  }

  function toCartItem(selected: string) {
    if (!product) return null;
    return {
      id: product.id,
      name: product.name,
      price: product.price,
      currency: product.currency,
      image: product.image,
      sellerName: product.sellerName,
      size: selected,
      stock: product.stock || 1,
    };
  }

  async function saveReview() {
    if (!token) {
      router.push("/login");
      return;
    }
    if (myStars < 1) {
      setReviewError("Choose a star rating.");
      return;
    }
    setSavingReview(true);
    setReviewError("");
    setReviewSaved(false);
    try {
      const written = comment.trim();
      await api("/product-ratings", {
        method: "POST",
        token,
        body: written ? { productId: id, stars: myStars, comment: written } : { productId: id, stars: myStars },
      });
      setReviewSaved(true);
      setComment("");
      await loadReviews();
    } catch (err) {
      setReviewError(err instanceof Error ? err.message : "Could not save the review");
    } finally {
      setSavingReview(false);
    }
  }

  const discount = product?.compareAtPrice && product.compareAtPrice > product.price
    ? Math.round((1 - product.price / product.compareAtPrice) * 100)
    : product?.discountPercent || 0;
  const selectedArea = areas.find((area) => area.id === areaId);
  const reviewCount = reviews.length;
  const average = reviewCount ? Math.round((reviews.reduce((sum, review) => sum + review.stars, 0) / reviewCount) * 10) / 10 : 0;

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <AppHeader />
      {!product && !error ? <ActivityIndicator color={colors.orange} style={{ marginTop: 40 }} /> : null}
      {error && !product ? <Text style={styles.error}>{error}</Text> : null}
      {product ? (
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.topRow}>
            <Pressable onPress={() => router.back()}><Text style={styles.back}>Back to marketplace</Text></Pressable>
            <Pressable onPress={listingMenu} hitSlop={10} accessibilityRole="button" accessibilityLabel="Report or block">
              <Ionicons name="ellipsis-horizontal-circle-outline" size={26} color={colors.muted} />
            </Pressable>
          </View>
          <View style={styles.hero}>
            {product.image ? <Image source={{ uri: product.images?.[0] || product.image }} style={styles.image} contentFit="cover" /> : null}
          </View>
          <Text style={styles.name}>{product.name}</Text>
          <Text style={styles.ratingLine}>{product.ratingCount > 0 ? `${(product.ratingAverage || average).toFixed(1)} · ${product.ratingCount} rating${product.ratingCount === 1 ? "" : "s"}` : "No ratings yet"}</Text>
          <Stars value={Math.round(product.ratingCount > 0 ? product.ratingAverage || average : 0)} />
          {product.brand ? <Text style={styles.meta}>Brand: <Text style={styles.brand}>{product.brand}</Text></Text> : null}
          <View style={styles.priceRow}>
            <Text style={styles.price}>{formatMoney(product.price, product.currency)}</Text>
            {product.compareAtPrice && product.compareAtPrice > product.price ? <Text style={styles.old}>{formatMoney(product.compareAtPrice, product.currency)}</Text> : null}
            {discount > 0 ? <Text style={styles.discount}>-{discount}%</Text> : null}
          </View>
          <Text style={styles.meta}>{product.stock > 0 ? `${product.stock} in stock` : "Out of stock"}{product.condition ? ` · ${product.condition}` : ""}</Text>
          {product.sizes?.length ? (
            <View style={styles.sizes}>
              {product.sizes.map((option) => (
                <Pressable key={option} onPress={() => setSize(option)} style={[styles.size, size === option && styles.sizeOn]}>
                  <Text style={[styles.sizeLabel, size === option && styles.sizeLabelOn]}>{option}</Text>
                </Pressable>
              ))}
            </View>
          ) : null}
          <View style={styles.qtyRow}>
            <Text style={styles.qtyLabel}>Qty</Text>
            <TextInput value={quantity} onChangeText={setQuantity} keyboardType="number-pad" style={styles.qty} />
          </View>
          {error ? <Text style={styles.error}>{error}</Text> : null}
          {notice ? <Text style={styles.notice}>{notice}</Text> : null}
          <Pressable
            style={styles.primary}
            onPress={() => {
              const selected = chosenSize();
              const item = selected === null ? null : toCartItem(selected);
              if (!item) return;
              startBuyNow(item, qty());
              router.push("/checkout?buy=now");
            }}
          >
            <Text style={styles.primaryLabel}>{product.stock < 1 ? "Out of stock" : "Buy now"}</Text>
          </Pressable>
          <Pressable
            style={styles.secondary}
            onPress={() => {
              const selected = chosenSize();
              const item = selected === null ? null : toCartItem(selected);
              if (!item) return;
              addItem(item, qty());
              setNotice("Added to your cart");
            }}
          >
            <Text style={styles.secondaryLabel}>Add to cart</Text>
          </Pressable>

          <View style={styles.card}>
            <Text style={styles.kicker}>Delivery & returns</Text>
            <Text style={styles.cardTitle}>Door delivery</Text>
            <Text style={styles.cardCopy}>You pay the seller when the order arrives at the address you enter at checkout.</Text>
            {product.sellerLocation ? <Text style={styles.cardCopy}>Ships from {product.sellerLocation}</Text> : null}
            <Text style={styles.cardTitle}>Estimate transport from Kampala</Text>
            <Pressable style={styles.areaButton} onPress={() => setAreaOpen((open) => !open)}>
              <Text style={selectedArea ? styles.areaValue : styles.areaPlaceholder}>{selectedArea?.name || "Choose your area"}</Text>
              <Text style={styles.areaPlaceholder}>{areaOpen ? "−" : "⌄"}</Text>
            </Pressable>
            {areaOpen ? (
              <View style={styles.areaList}>
                {areas.map((area) => (
                  <Pressable key={area.id} onPress={() => { setAreaId(area.id); setAreaOpen(false); }} style={styles.areaItem}>
                    <Text style={styles.areaValue}>{area.name}</Text>
                  </Pressable>
                ))}
                {areas.length === 0 ? <Text style={styles.cardCopy}>No areas yet.</Text> : null}
              </View>
            ) : null}
            {selectedArea ? (
              <Text style={styles.cardCopy}>Estimated transport <Text style={styles.brand}>{formatMoney(selectedArea.amountUGX)}</Text></Text>
            ) : (
              <Text style={styles.hint}>{areas.length ? "Pick an area to see the estimated transport cost." : "Transport estimates appear here once areas are added."}</Text>
            )}
          </View>

          <View style={styles.card}>
            <Text style={styles.kicker}>Seller information</Text>
            <Pressable
              disabled={!product.sellerSlug}
              onPress={() => product.sellerSlug && router.push({ pathname: "/shop/[slug]", params: { slug: product.sellerSlug } })}
            >
              <View style={styles.sellerRow}>
                <Text style={styles.sellerName}>{product.sellerName || "Lensh seller"}</Text>
                {product.sellerVerified ? <VerifiedBadge size={18} /> : null}
              </View>
            </Pressable>
            {product.sellerLocation ? <Text style={styles.cardCopy}>{product.sellerLocation}</Text> : null}
            {product.lenshWhatsapp ? (
              <Pressable style={styles.whatsapp} onPress={() => Linking.openURL(whatsappHref(product.lenshWhatsapp || "", product.name))}>
                <Text style={styles.whatsappLabel}>WhatsApp Lensh</Text>
              </Pressable>
            ) : null}
            {product.category ? <Text style={styles.cardCopy}>{product.category}</Text> : null}
            <View style={styles.safetyRow}>
              <Pressable style={styles.safetyLink} onPress={() => setReportTarget({ type: "product", id: product.id, label: product.name })}>
                <Ionicons name="flag-outline" size={16} color={colors.muted} />
                <Text style={styles.safetyLabel}>Report listing</Text>
              </Pressable>
              <Pressable style={styles.safetyLink} onPress={blockSeller}>
                <Ionicons name="ban-outline" size={16} color={colors.muted} />
                <Text style={styles.safetyLabel}>Block seller</Text>
              </Pressable>
            </View>
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Product details</Text>
            <Text style={styles.cardCopy}>{product.description || "No description yet."}</Text>
            {product.specifications?.length ? (
              <View style={{ marginTop: 10 }}>
                <Text style={styles.cardTitle}>Product characteristics</Text>
                {product.specifications.map((spec) => (
                  <Text key={`${spec.label}-${spec.value}`} style={styles.cardCopy}>• {spec.label}: {spec.value}</Text>
                ))}
              </View>
            ) : null}
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Customer feedback</Text>
            <Text style={styles.kicker}>Verified ratings ({reviewCount})</Text>
            <View style={styles.score}>
              <Text style={styles.scoreValue}>{reviewCount ? average.toFixed(1) : "0.0"}/5</Text>
              <Stars value={Math.round(average)} />
              <Text style={styles.hint}>{reviewCount} verified rating{reviewCount === 1 ? "" : "s"}</Text>
            </View>
            {reviews.slice(0, 3).map((review) => (
              <View key={review.id} style={styles.review}>
                <View style={styles.reviewTop}>
                  <Stars value={review.stars} />
                  <Pressable onPress={() => reviewMenu(review)} hitSlop={10} accessibilityRole="button" accessibilityLabel="Report or block reviewer">
                    <Ionicons name="ellipsis-horizontal" size={20} color={colors.muted} />
                  </Pressable>
                </View>
                {review.comment ? <Text style={styles.cardCopy}>{review.comment}</Text> : null}
                <Text style={styles.hint}>{when(review.createdAt)}{review.reviewerName ? ` by ${review.reviewerName}` : ""}{review.verifiedPurchase ? " · Verified purchase" : ""}</Text>
              </View>
            ))}
            {reviewCount === 0 ? <Text style={styles.hint}>No reviews yet.</Text> : null}
            <Text style={styles.cardTitle}>Write a review</Text>
            <Stars value={myStars} onPick={setMyStars} />
            <TextInput value={comment} onChangeText={setComment} placeholder="Share what you think of this product" placeholderTextColor="#a1a1aa" multiline style={styles.reviewInput} />
            {reviewError ? <Text style={styles.error}>{reviewError}</Text> : null}
            {reviewSaved ? <Text style={styles.notice}>Review saved.</Text> : null}
            <Pressable style={styles.reviewButton} disabled={savingReview} onPress={saveReview}>
              <Text style={styles.primaryLabel}>{savingReview ? "Saving…" : "Submit review"}</Text>
            </Pressable>
          </View>

          {related.length ? (
            <View>
              <Text style={styles.relatedTitle}>More in {product.category}</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.relatedRow}>
                {related.map((item) => (
                  <View key={item.id} style={styles.relatedItem}>
                    <ProductTile product={item} fill />
                  </View>
                ))}
              </ScrollView>
            </View>
          ) : null}
        </ScrollView>
      ) : null}
      <ReportSheet target={reportTarget} onClose={() => setReportTarget(null)} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  content: { padding: 16, paddingBottom: 40 },
  back: { fontFamily: font.bold, color: colors.orange },
  topRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 10 },
  reviewTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  safetyRow: { flexDirection: "row", gap: 18, marginTop: 12, paddingTop: 12, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.line },
  safetyLink: { flexDirection: "row", alignItems: "center", gap: 6 },
  safetyLabel: { fontFamily: font.medium, color: colors.muted, fontSize: 14 },
  hero: { height: 320, borderRadius: 18, backgroundColor: colors.white, overflow: "hidden", borderWidth: 1, borderColor: "#f4e6dc" },
  image: { width: "100%", height: "100%" },
  name: { marginTop: 16, fontFamily: font.bold, fontSize: 24, color: colors.ink },
  ratingLine: { marginTop: 8, fontFamily: font.regular, color: colors.muted },
  stars: { flexDirection: "row", gap: 2, marginTop: 2 },
  star: { fontSize: 18 },
  starOn: { color: "#f59e0b" },
  starOff: { color: "#e4e4e7" },
  brand: { color: colors.orange, fontFamily: font.bold },
  priceRow: { marginTop: 8, flexDirection: "row", alignItems: "flex-end", gap: 8 },
  price: { fontFamily: font.bold, fontSize: 22, color: colors.orange },
  old: { fontFamily: font.regular, color: "#a1a1aa", textDecorationLine: "line-through", marginBottom: 2 },
  discount: { fontFamily: font.bold, color: colors.orange, marginBottom: 2 },
  meta: { marginTop: 6, fontFamily: font.regular, color: colors.muted },
  sizes: { marginTop: 16, flexDirection: "row", flexWrap: "wrap", gap: 8 },
  size: { borderRadius: 999, borderWidth: 1, borderColor: "#e4e4e7", paddingHorizontal: 14, paddingVertical: 8, backgroundColor: colors.white },
  sizeOn: { borderColor: colors.orange, backgroundColor: colors.orange },
  sizeLabel: { fontFamily: font.medium, color: colors.ink },
  sizeLabelOn: { color: colors.white },
  qtyRow: { marginTop: 14, flexDirection: "row", alignItems: "center", gap: 12 },
  qtyLabel: { fontFamily: font.bold, color: colors.ink },
  qty: { width: 72, height: 44, borderRadius: 10, borderWidth: 1, borderColor: "#e4e4e7", backgroundColor: colors.white, textAlign: "center", fontFamily: font.medium, fontSize: 16 },
  error: { marginTop: 12, color: colors.danger, fontFamily: font.medium },
  notice: { marginTop: 12, color: colors.orangeDeep, fontFamily: font.medium },
  primary: { marginTop: 18, height: 52, borderRadius: 8, backgroundColor: colors.orange, alignItems: "center", justifyContent: "center" },
  primaryLabel: { color: colors.white, fontFamily: font.bold, fontSize: 16 },
  secondary: { marginTop: 10, height: 52, borderRadius: 8, borderWidth: 1.5, borderColor: colors.orange, alignItems: "center", justifyContent: "center" },
  secondaryLabel: { color: colors.orange, fontFamily: font.bold, fontSize: 16 },
  card: { marginTop: 16, borderRadius: 16, borderWidth: 1, borderColor: "#e4e4e7", backgroundColor: colors.white, padding: 14, gap: 6 },
  kicker: { fontFamily: font.bold, fontSize: 12, letterSpacing: 0.6, color: colors.muted, textTransform: "uppercase" },
  cardTitle: { marginTop: 6, fontFamily: font.bold, color: colors.ink, fontSize: 16 },
  cardCopy: { fontFamily: font.regular, color: "#3f3f46", lineHeight: 20 },
  hint: { fontFamily: font.regular, color: colors.muted, fontSize: 12, lineHeight: 18 },
  areaButton: { height: 44, borderRadius: 10, borderWidth: 1, borderColor: colors.orange, paddingHorizontal: 12, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  areaPlaceholder: { fontFamily: font.regular, color: colors.muted },
  areaValue: { fontFamily: font.medium, color: colors.ink },
  areaList: { borderWidth: 1, borderColor: "#e4e4e7", borderRadius: 10, overflow: "hidden" },
  areaItem: { paddingHorizontal: 12, paddingVertical: 10, borderTopWidth: 1, borderTopColor: "#f4f4f5" },
  sellerRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  sellerName: { fontFamily: font.bold, color: colors.orange, fontSize: 16 },
  whatsapp: { marginTop: 8, height: 44, borderRadius: 8, backgroundColor: "#25D366", alignItems: "center", justifyContent: "center" },
  whatsappLabel: { color: colors.white, fontFamily: font.bold },
  score: { borderRadius: 12, backgroundColor: "#f4f4f5", padding: 16, alignItems: "center", gap: 4 },
  scoreValue: { fontFamily: font.bold, fontSize: 28, color: "#f59e0b" },
  review: { paddingTop: 10, borderTopWidth: 1, borderTopColor: "#f4f4f5", gap: 4 },
  reviewInput: { minHeight: 90, borderRadius: 12, borderWidth: 1, borderColor: "#e4e4e7", padding: 12, fontFamily: font.regular, fontSize: 15, textAlignVertical: "top" },
  reviewButton: { height: 44, borderRadius: 22, backgroundColor: colors.orange, alignItems: "center", justifyContent: "center", alignSelf: "flex-start", paddingHorizontal: 18 },
  relatedTitle: { marginTop: 22, marginBottom: 10, fontFamily: font.bold, fontSize: 20, color: colors.ink },
  relatedRow: { gap: 10 },
  relatedItem: { width: 170 },
});
