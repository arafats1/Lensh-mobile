import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { AppHeader } from "@/components/AppHeader";
import { colors, font } from "@/constants/brand";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";
import { BUILTIN_CATEGORIES, orderCategories } from "@/lib/categories";
import { formatMoney } from "@/lib/format";

type GalleryImage = { original: string; card: string; thumbnail: string };

type ProductDetail = {
  id: string;
  name: string;
  description?: string;
  price: number;
  compareAtPrice: number | null;
  discountPercent?: number;
  category: string;
  brand: string;
  condition: string;
  stock: number;
  status: string;
  sizes: string[];
  images?: string[];
  gallery?: GalleryImage[];
};

export function SellerProductForm({ productId }: { productId?: string }) {
  const { token, user } = useAuth();
  const [categories, setCategories] = useState(BUILTIN_CATEGORIES);
  const [loading, setLoading] = useState(Boolean(productId));
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState(BUILTIN_CATEGORIES[0]);
  const [brand, setBrand] = useState("");
  const [condition, setCondition] = useState("Brand New");
  const [stock, setStock] = useState("1");
  const [status, setStatus] = useState("active");
  const [sizeDraft, setSizeDraft] = useState("");
  const [sizes, setSizes] = useState<string[]>([]);
  const [gallery, setGallery] = useState<GalleryImage[]>([]);
  const [localPhotos, setLocalPhotos] = useState<{ uri: string; dataUrl: string }[]>([]);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  useEffect(() => {
    api<{ data: string[] }>("/marketplace/categories")
      .then((result) => setCategories(orderCategories(result.data || [])))
      .catch(() => setCategories(BUILTIN_CATEGORIES));
  }, []);

  useEffect(() => {
    if (!productId || !token) return;
    api<{ data: ProductDetail }>(`/products/${productId}`, { token })
      .then((result) => {
        const product = result.data;
        setName(product.name || "");
        setDescription(product.description || "");
        setPrice(String(product.price || ""));
        setCategory(product.category || BUILTIN_CATEGORIES[0]);
        setBrand(product.brand || "");
        setCondition(product.condition || "Brand New");
        setStock(String(product.stock || 1));
        setStatus(product.status || "active");
        setSizes(product.sizes || []);
        setGallery(product.gallery || (product.images || []).map((url) => ({ original: url, card: url, thumbnail: url })));
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Could not open this product"))
      .finally(() => setLoading(false));
  }, [productId, token]);

  function addSizes() {
    const incoming = sizeDraft.split(",").map((size) => size.trim()).filter(Boolean);
    if (!incoming.length) return;
    setSizes((current) => {
      const next = [...current];
      for (const size of incoming) {
        if (!next.some((entry) => entry.toLowerCase() === size.toLowerCase())) next.push(size);
      }
      return next.slice(0, 24);
    });
    setSizeDraft("");
  }

  async function pickPhotos() {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      setError("Allow photo access to add product images.");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsMultipleSelection: true,
      quality: 0.7,
      base64: true,
      selectionLimit: 8,
    });
    if (result.canceled) return;
    const next = result.assets
      .filter((asset) => asset.base64)
      .slice(0, 8)
      .map((asset) => ({
        uri: asset.uri,
        dataUrl: `data:${asset.mimeType || "image/jpeg"};base64,${asset.base64}`,
      }));
    setLocalPhotos((current) => [...current, ...next].slice(0, 8));
  }

  async function onSubmit() {
    if (!token || user?.accountType !== "seller") {
      router.push("/login");
      return;
    }
    if (!name.trim() || !category) {
      setError("Name and category are required.");
      return;
    }
    if (!gallery.length && !localPhotos.length) {
      setError("Add at least one photo.");
      return;
    }
    const priceUGX = Math.round(Number(price.replace(/\D/g, "")) || 0);
    if (priceUGX <= 0) {
      setError("Enter a price.");
      return;
    }
    setPending(true);
    setError("");
    try {
      let uploaded: GalleryImage[] = [];
      if (localPhotos.length) {
        const result = await api<{ data: GalleryImage[] }>("/products/images", {
          method: "POST",
          token,
          body: { files: localPhotos.map((photo) => photo.dataUrl) },
        });
        uploaded = result.data || [];
      }
      const images = [...gallery, ...uploaded].slice(0, 8);
      const body = {
        name: name.trim(),
        description: description.trim(),
        priceUGX,
        compareAtUGX: null,
        discountPercent: 0,
        category,
        brand: brand.trim(),
        itemCondition: condition,
        stockQuantity: Math.max(1, Math.round(Number(stock) || 1)),
        status,
        sizes,
        images,
      };
      if (productId) await api(`/products/${productId}`, { method: "PUT", token, body });
      else await api("/products", { method: "POST", token, body });
      router.replace("/seller/listings");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save the product");
    } finally {
      setPending(false);
    }
  }

  if (loading) {
    return (
      <View style={styles.screen}>
        <StatusBar style="light" />
        <AppHeader />
        <ActivityIndicator color={colors.orange} style={{ marginTop: 40 }} />
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <AppHeader />
      <ScrollView contentContainerStyle={styles.pad} keyboardShouldPersistTaps="handled">
        <Pressable onPress={() => router.push("/seller/listings")}><Text style={styles.back}>Listings</Text></Pressable>
        <Text style={styles.title}>{productId ? "Edit product" : "New product"}</Text>
        <TextInput value={name} onChangeText={setName} placeholder="Product name" placeholderTextColor="#a1a1aa" style={styles.input} />
        <TextInput value={description} onChangeText={setDescription} placeholder="Description" placeholderTextColor="#a1a1aa" multiline style={[styles.input, styles.area]} />
        <TextInput value={price} onChangeText={setPrice} keyboardType="number-pad" placeholder="Price UGX" placeholderTextColor="#a1a1aa" style={styles.input} />
        {Number(price.replace(/\D/g, "")) > 0 ? <Text style={styles.hint}>Selling price {formatMoney(Number(price.replace(/\D/g, "")))}</Text> : null}
        <Text style={styles.label}>Category</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
          {categories.map((option) => (
            <Pressable key={option} onPress={() => setCategory(option)} style={[styles.chip, category === option && styles.chipOn]}>
              <Text style={[styles.chipLabel, category === option && styles.chipLabelOn]}>{option}</Text>
            </Pressable>
          ))}
        </ScrollView>
        <TextInput value={brand} onChangeText={setBrand} placeholder="Brand (optional)" placeholderTextColor="#a1a1aa" style={styles.input} />
        <Text style={styles.label}>Condition</Text>
        <View style={styles.chips}>
          {["Brand New", "Second Hand"].map((option) => (
            <Pressable key={option} onPress={() => setCondition(option)} style={[styles.chip, condition === option && styles.chipOn]}>
              <Text style={[styles.chipLabel, condition === option && styles.chipLabelOn]}>{option}</Text>
            </Pressable>
          ))}
        </View>
        <TextInput value={stock} onChangeText={setStock} keyboardType="number-pad" placeholder="Stock quantity" placeholderTextColor="#a1a1aa" style={styles.input} />
        <Text style={styles.label}>Status</Text>
        <View style={styles.chips}>
          {["active", "draft", "out_of_stock"].map((option) => (
            <Pressable key={option} onPress={() => setStatus(option)} style={[styles.chip, status === option && styles.chipOn]}>
              <Text style={[styles.chipLabel, status === option && styles.chipLabelOn]}>{option}</Text>
            </Pressable>
          ))}
        </View>
        <View style={styles.sizeRow}>
          <TextInput value={sizeDraft} onChangeText={setSizeDraft} placeholder="Sizes, comma separated" placeholderTextColor="#a1a1aa" style={[styles.input, { flex: 1 }]} />
          <Pressable style={styles.sizeAdd} onPress={addSizes}><Text style={styles.primaryLabel}>Add</Text></Pressable>
        </View>
        <View style={styles.chips}>
          {sizes.map((size) => (
            <Pressable key={size} onPress={() => setSizes((current) => current.filter((entry) => entry !== size))} style={styles.chip}>
              <Text style={styles.chipLabel}>{size} ×</Text>
            </Pressable>
          ))}
        </View>
        <Text style={styles.label}>Photos</Text>
        <Pressable style={styles.secondary} onPress={pickPhotos}><Text style={styles.secondaryLabel}>Choose photos</Text></Pressable>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.photos}>
          {gallery.map((image) => (
            <View key={image.card || image.original} style={styles.photo}>
              <Image source={{ uri: image.card || image.original }} style={styles.photoImage} contentFit="cover" />
              <Pressable style={styles.remove} onPress={() => setGallery((current) => current.filter((entry) => entry !== image))}>
                <Text style={styles.removeLabel}>Remove</Text>
              </Pressable>
            </View>
          ))}
          {localPhotos.map((photo) => (
            <View key={photo.uri} style={styles.photo}>
              <Image source={{ uri: photo.uri }} style={styles.photoImage} contentFit="cover" />
              <Pressable style={styles.remove} onPress={() => setLocalPhotos((current) => current.filter((entry) => entry.uri !== photo.uri))}>
                <Text style={styles.removeLabel}>Remove</Text>
              </Pressable>
            </View>
          ))}
        </ScrollView>
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <Pressable disabled={pending} style={styles.primary} onPress={onSubmit}>
          <Text style={styles.primaryLabel}>{pending ? "Saving…" : productId ? "Save changes" : "Publish product"}</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  pad: { padding: 16, paddingBottom: 40, gap: 10 },
  back: { fontFamily: font.bold, color: colors.orange },
  title: { fontFamily: font.bold, fontSize: 28, color: colors.ink, marginBottom: 4 },
  input: { minHeight: 50, borderRadius: 14, borderWidth: 1, borderColor: "#e4e4e7", backgroundColor: colors.white, paddingHorizontal: 14, paddingVertical: 12, fontFamily: font.regular, fontSize: 16, color: colors.ink },
  area: { minHeight: 110, textAlignVertical: "top" },
  label: { marginTop: 4, fontFamily: font.bold, color: colors.ink },
  hint: { fontFamily: font.medium, color: colors.orangeDeep },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: { borderRadius: 999, borderWidth: 1, borderColor: "#e4e4e7", backgroundColor: colors.white, paddingHorizontal: 12, paddingVertical: 8 },
  chipOn: { borderColor: colors.orange, backgroundColor: colors.orange },
  chipLabel: { fontFamily: font.medium, color: colors.ink },
  chipLabelOn: { color: colors.white },
  sizeRow: { flexDirection: "row", gap: 8, alignItems: "center" },
  sizeAdd: { height: 50, borderRadius: 14, backgroundColor: colors.orange, paddingHorizontal: 16, alignItems: "center", justifyContent: "center" },
  photos: { gap: 10 },
  photo: { width: 110, gap: 6 },
  photoImage: { width: 110, height: 110, borderRadius: 14, backgroundColor: colors.white },
  remove: { alignItems: "center" },
  removeLabel: { fontFamily: font.bold, color: colors.danger, fontSize: 12 },
  error: { color: colors.danger, fontFamily: font.medium },
  primary: { height: 52, borderRadius: 26, backgroundColor: colors.orange, alignItems: "center", justifyContent: "center", marginTop: 8 },
  primaryLabel: { color: colors.white, fontFamily: font.bold, fontSize: 16 },
  secondary: { height: 48, borderRadius: 24, borderWidth: 1.5, borderColor: colors.orange, alignItems: "center", justifyContent: "center" },
  secondaryLabel: { color: colors.orange, fontFamily: font.bold },
});
