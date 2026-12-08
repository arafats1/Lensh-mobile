import { Image } from "expo-image";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { AppHeader } from "@/components/AppHeader";
import { colors, font } from "@/constants/brand";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";
import { formatMoney } from "@/lib/format";
import type { Product } from "@/lib/types";

export default function SellerListingsScreen() {
  const { user, token } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(() => {
    if (!token || user?.accountType !== "seller") {
      setLoading(false);
      return;
    }
    setLoading(true);
    api<{ data: Product[] }>("/products/mine", { token })
      .then((result) => setProducts(result.data || []))
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, [token, user?.accountType]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  async function remove(id: string) {
    if (!token) return;
    Alert.alert("Delete product", "Remove this listing from Lensh?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          await api(`/products/${id}`, { method: "DELETE", token });
          load();
        },
      },
    ]);
  }

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <AppHeader />
      <ScrollView contentContainerStyle={styles.pad}>
        <Pressable onPress={() => router.push("/seller")}><Text style={styles.back}>Dashboard</Text></Pressable>
        <View style={styles.head}>
          <Text style={styles.title}>Listings</Text>
          <Pressable style={styles.add} onPress={() => router.push("/seller/product/new")}><Text style={styles.addLabel}>Add product</Text></Pressable>
        </View>
        {loading ? <ActivityIndicator color={colors.orange} /> : null}
        {products.map((product) => (
          <View key={product.id} style={styles.card}>
            <View style={styles.thumb}>{product.image ? <Image source={{ uri: product.image }} style={styles.image} contentFit="cover" /> : null}</View>
            <View style={{ flex: 1, gap: 4 }}>
              <Text style={styles.name}>{product.name}</Text>
              <Text style={styles.muted}>{product.category} · {product.stock} in stock · {product.status}</Text>
              <Text style={styles.price}>{formatMoney(product.price, product.currency)}</Text>
              <View style={styles.actions}>
                <Pressable onPress={() => router.push({ pathname: "/seller/product/[id]", params: { id: product.id } })}><Text style={styles.link}>Edit</Text></Pressable>
                <Pressable onPress={() => remove(product.id)}><Text style={styles.delete}>Delete</Text></Pressable>
              </View>
            </View>
          </View>
        ))}
        {!loading && products.length === 0 ? <Text style={styles.muted}>No products yet. Add your first listing.</Text> : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  pad: { padding: 16, paddingBottom: 40, gap: 12 },
  back: { fontFamily: font.bold, color: colors.orange },
  head: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  title: { fontFamily: font.bold, fontSize: 28, color: colors.ink },
  add: { height: 40, borderRadius: 20, backgroundColor: colors.orange, paddingHorizontal: 14, alignItems: "center", justifyContent: "center" },
  addLabel: { color: colors.white, fontFamily: font.bold },
  card: { flexDirection: "row", gap: 12, backgroundColor: colors.white, borderRadius: 18, padding: 12, borderWidth: 1, borderColor: "#f4e6dc" },
  thumb: { width: 72, height: 72, borderRadius: 14, backgroundColor: colors.paper, overflow: "hidden" },
  image: { width: "100%", height: "100%" },
  name: { fontFamily: font.bold, color: colors.ink },
  muted: { fontFamily: font.regular, color: colors.muted },
  price: { fontFamily: font.bold, color: colors.orange },
  actions: { flexDirection: "row", gap: 16, marginTop: 4 },
  link: { fontFamily: font.bold, color: colors.orange },
  delete: { fontFamily: font.bold, color: colors.danger },
});
