import Ionicons from "@expo/vector-icons/Ionicons";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { AppHeader } from "@/components/AppHeader";
import { ProductTile } from "@/components/ProductTile";
import { VerifiedBadge } from "@/components/VerifiedBadge";
import { colors, font } from "@/constants/brand";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";
import { confirmBlock, showActions } from "@/lib/moderation";
import type { Product } from "@/lib/types";

export default function ShopScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const [shop, setShop] = useState<{ name: string; location: string; verified?: boolean } | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [error, setError] = useState("");
  const { token } = useAuth();

  useEffect(() => {
    if (!slug) return;
    api<{ data: { shop: { name: string; location: string; verified?: boolean }; products: Product[] } }>(`/shops/${slug}`, { token })
      .then((result) => {
        setShop(result.data.shop);
        setProducts(result.data.products || []);
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Could not open this shop"));
  }, [slug, token]);

  function shopMenu() {
    showActions(shop?.name || "This shop", [
      {
        label: "Block seller",
        destructive: true,
        onPress: async () => {
          if (!token) {
            router.push("/login");
            return;
          }
          if (await confirmBlock(token, shop?.name || "this seller", { shopSlug: String(slug) }, "their listings or shop")) router.back();
        },
      },
    ]);
  }

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <AppHeader />
      <ScrollView contentContainerStyle={styles.content}>
        {!shop && !error ? <ActivityIndicator color={colors.orange} /> : null}
        {error ? <Text style={styles.error}>{error}</Text> : null}
        {shop ? (
          <>
            <View style={styles.titleRow}>
              <Text style={styles.title}>{shop.name}</Text>
              {shop.verified ? <VerifiedBadge size={24} /> : null}
              <Pressable onPress={shopMenu} hitSlop={10} style={styles.more} accessibilityRole="button" accessibilityLabel="Block seller">
                <Ionicons name="ellipsis-horizontal-circle-outline" size={26} color={colors.muted} />
              </Pressable>
            </View>
            {shop.location ? <Text style={styles.meta}>{shop.location}</Text> : null}
            <View style={styles.grid}>
              {products.map((product) => <ProductTile key={product.id} product={product} />)}
            </View>
            {products.length === 0 ? <Text style={styles.meta}>No products in this shop yet.</Text> : null}
          </>
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  content: { padding: 16, paddingBottom: 32 },
  titleRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  more: { marginLeft: "auto" },
  title: { fontFamily: font.bold, fontSize: 26, color: colors.ink },
  meta: { marginTop: 4, marginBottom: 14, fontFamily: font.regular, color: colors.muted },
  error: { color: colors.danger, fontFamily: font.medium },
  grid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between" },
});
