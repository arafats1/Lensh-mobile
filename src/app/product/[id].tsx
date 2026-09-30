import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { AppHeader } from "@/components/AppHeader";
import { colors, font } from "@/constants/brand";
import { useCart } from "@/context/CartContext";
import { api } from "@/lib/api";
import { formatMoney } from "@/lib/format";
import type { Product } from "@/lib/types";

export default function ProductScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { addItem, startBuyNow } = useCart();
  const [product, setProduct] = useState<Product | null>(null);
  const [size, setSize] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (!id) return;
    api<{ data: Product }>(`/products/${id}`)
      .then((result) => setProduct(result.data))
      .catch((err) => setError(err instanceof Error ? err.message : "Could not open this product"));
  }, [id]);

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

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <AppHeader />
      {!product && !error ? <ActivityIndicator color={colors.orange} style={{ marginTop: 40 }} /> : null}
      {error && !product ? <Text style={styles.error}>{error}</Text> : null}
      {product ? (
        <ScrollView contentContainerStyle={styles.content}>
          <Pressable onPress={() => router.back()}><Text style={styles.back}>Back</Text></Pressable>
          <View style={styles.hero}>
            {product.image ? <Image source={{ uri: product.images?.[0] || product.image }} style={styles.image} contentFit="cover" /> : null}
          </View>
          <Text style={styles.name}>{product.name}</Text>
          <Text style={styles.price}>{formatMoney(product.price, product.currency)}</Text>
          {product.compareAtPrice && product.compareAtPrice > product.price ? (
            <Text style={styles.old}>{formatMoney(product.compareAtPrice, product.currency)}</Text>
          ) : null}
          <Text style={styles.meta}>{product.sellerName}{product.sellerVerified ? " · Verified" : ""}{product.sellerLocation ? ` · ${product.sellerLocation}` : ""}</Text>
          {product.category ? <Text style={styles.meta}>{product.category}{product.condition ? ` · ${product.condition}` : ""}</Text> : null}
          {product.description ? <Text style={styles.body}>{product.description}</Text> : null}
          {product.sizes?.length ? (
            <View style={styles.sizes}>
              {product.sizes.map((option) => (
                <Pressable key={option} onPress={() => setSize(option)} style={[styles.size, size === option && styles.sizeOn]}>
                  <Text style={[styles.sizeLabel, size === option && styles.sizeLabelOn]}>{option}</Text>
                </Pressable>
              ))}
            </View>
          ) : null}
          {error ? <Text style={styles.error}>{error}</Text> : null}
          {notice ? <Text style={styles.notice}>{notice}</Text> : null}
          <Pressable
            style={styles.primary}
            onPress={() => {
              const selected = chosenSize();
              const item = selected === null ? null : toCartItem(selected);
              if (!item) return;
              startBuyNow(item);
              router.push("/checkout?buy=now");
            }}
          >
            <Text style={styles.primaryLabel}>Buy now · {formatMoney(product.price, product.currency)}</Text>
          </Pressable>
          <Pressable
            style={styles.secondary}
            onPress={() => {
              const selected = chosenSize();
              const item = selected === null ? null : toCartItem(selected);
              if (!item) return;
              addItem(item);
              setNotice("Added to your cart");
            }}
          >
            <Text style={styles.secondaryLabel}>Add to cart</Text>
          </Pressable>
        </ScrollView>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  content: { padding: 16, paddingBottom: 32 },
  back: { fontFamily: font.bold, color: colors.orange, marginBottom: 10 },
  hero: { height: 280, borderRadius: 24, backgroundColor: colors.white, overflow: "hidden", borderWidth: 1, borderColor: "#f4e6dc" },
  image: { width: "100%", height: "100%" },
  name: { marginTop: 16, fontFamily: font.bold, fontSize: 24, color: colors.ink },
  price: { marginTop: 6, fontFamily: font.bold, fontSize: 20, color: colors.orange },
  old: { fontFamily: font.regular, color: colors.muted, textDecorationLine: "line-through" },
  meta: { marginTop: 6, fontFamily: font.regular, color: colors.muted },
  body: { marginTop: 14, fontFamily: font.regular, fontSize: 15, lineHeight: 22, color: colors.ink },
  sizes: { marginTop: 16, flexDirection: "row", flexWrap: "wrap", gap: 8 },
  size: { borderRadius: 999, borderWidth: 1, borderColor: "#e4e4e7", paddingHorizontal: 14, paddingVertical: 8, backgroundColor: colors.white },
  sizeOn: { borderColor: colors.orange, backgroundColor: colors.cream },
  sizeLabel: { fontFamily: font.medium, color: colors.ink },
  sizeLabelOn: { color: colors.orange },
  error: { marginTop: 12, color: colors.danger, fontFamily: font.medium },
  notice: { marginTop: 12, color: colors.orangeDeep, fontFamily: font.medium },
  primary: { marginTop: 18, height: 52, borderRadius: 26, backgroundColor: colors.orange, alignItems: "center", justifyContent: "center" },
  primaryLabel: { color: colors.white, fontFamily: font.bold, fontSize: 16 },
  secondary: { marginTop: 10, height: 52, borderRadius: 26, borderWidth: 1.5, borderColor: colors.orange, alignItems: "center", justifyContent: "center" },
  secondaryLabel: { color: colors.orange, fontFamily: font.bold, fontSize: 16 },
});
