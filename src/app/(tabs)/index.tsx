import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { AppHeader } from "@/components/AppHeader";
import { MoviesBanner } from "@/components/MoviesBanner";
import { ProductTile } from "@/components/ProductTile";
import { colors, font } from "@/constants/brand";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";
import { onBlocksChanged } from "@/lib/moderation";
import type { AdSlide, PageResult, Product } from "@/lib/types";

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

function one(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] || "" : value || "";
}

export default function ShopScreen() {
  const { user, token } = useAuth();
  const firstName = (user?.fullName || user?.username || "").trim().split(/\s+/)[0];
  const params = useLocalSearchParams<{ q?: string; category?: string }>();
  const search = one(params.q).trim();
  const category = one(params.category).trim();
  const [tier, setTier] = useState<"premium" | "general">("premium");
  const [products, setProducts] = useState<Product[]>([]);
  const [ads, setAds] = useState<AdSlide[]>([]);
  const [page, setPage] = useState(1);
  const [pageCount, setPageCount] = useState(1);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async (nextPage: number, replace: boolean) => {
    const query = new URLSearchParams({ tier, page: String(nextPage), pageSize: "20" });
    if (search) query.set("q", search);
    if (category) query.set("category", category);
    const catalog = await api<PageResult<Product>>(`/products?${query.toString()}`, { token });
    setProducts((current) => replace ? catalog.data || [] : [...current, ...(catalog.data || [])]);
    setPage(nextPage);
    setPageCount(catalog.meta?.pagination?.pageCount || 1);
  }, [category, search, tier, token]);

  useEffect(() => {
    api<{ data: AdSlide[] }>("/marketplace-ads/active")
      .then((result) => setAds(result.data || []))
      .catch(() => setAds([]));
  }, []);

  useEffect(() => {
    setLoading(true);
    setError("");
    load(1, true)
      .catch((err) => setError(err instanceof Error ? err.message : "Could not load products"))
      .finally(() => setLoading(false));
  }, [load]);

  // Blocking a seller elsewhere drops their listings from this page.
  useEffect(() => onBlocksChanged(() => {
    load(1, true).catch(() => undefined);
  }), [load]);

  const hero = ads[0];

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <AppHeader />
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} tintColor={colors.orange} onRefresh={() => {
          setRefreshing(true);
          load(1, true).finally(() => setRefreshing(false));
        }} />}
      >
        {firstName && !search && !category ? (
          <View style={styles.welcome}>
            <View style={styles.welcomeText}>
              <Text style={styles.welcomeHello} numberOfLines={1}>{greeting()}, {firstName}</Text>
              <Text style={styles.welcomeSub}>What are you shopping for today?</Text>
            </View>
            <Pressable
              style={styles.avatar}
              onPress={() => router.navigate("/account")}
              accessibilityRole="button"
              accessibilityLabel="Open your account"
            >
              <Text style={styles.avatarLabel}>{firstName.charAt(0).toUpperCase()}</Text>
            </Pressable>
          </View>
        ) : null}
        {hero && !search && !category ? (
          <View style={[styles.hero, { backgroundColor: hero.backgroundColor || "#1a120e" }]}>
            <Text style={styles.eyebrow}>{hero.eyebrow}</Text>
            <Text style={styles.heroTitle}>{hero.title}</Text>
            {hero.priceLabel ? <Text style={styles.heroPrice}>{hero.priceLabel}</Text> : null}
            {hero.subtitle ? <Text style={styles.heroNote}>{hero.subtitle}</Text> : null}
          </View>
        ) : null}
        {!search && !category ? <MoviesBanner /> : null}
        <View style={styles.toolbar}>
          <View style={styles.tiers}>
            {(["premium", "general"] as const).map((value) => (
              <Pressable key={value} onPress={() => setTier(value)} style={[styles.tier, tier === value && styles.tierOn]}>
                <Text style={[styles.tierLabel, tier === value && styles.tierLabelOn]}>{value === "premium" ? "Premium" : "General"}</Text>
              </Pressable>
            ))}
          </View>
          {search || category ? <Text style={styles.filter}>{search ? `“${search}”` : category}</Text> : null}
        </View>
        {error ? <Text style={styles.error}>{error}</Text> : null}
        {loading ? <ActivityIndicator color={colors.orange} style={{ marginTop: 24 }} /> : (
          <View style={styles.grid}>
            {products.map((product) => <ProductTile key={product.id} product={product} />)}
          </View>
        )}
        {!loading && products.length === 0 ? <Text style={styles.empty}>No products in this view yet.</Text> : null}
        {!loading && page < pageCount ? (
          <Pressable style={styles.more} onPress={() => load(page + 1, false).catch((err) => setError(err.message))}>
            <Text style={styles.moreLabel}>Load more</Text>
          </Pressable>
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  content: { padding: 16, paddingBottom: 28 },
  welcome: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 14 },
  welcomeText: { flex: 1 },
  welcomeHello: { fontFamily: font.bold, fontSize: 22, color: colors.ink },
  welcomeSub: { marginTop: 2, fontFamily: font.regular, fontSize: 14, color: colors.muted },
  avatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.cream, borderWidth: 1, borderColor: colors.line, alignItems: "center", justifyContent: "center" },
  avatarLabel: { fontFamily: font.bold, fontSize: 18, color: colors.orange },
  hero: { borderRadius: 22, padding: 18, marginBottom: 16 },
  eyebrow: { color: "#f6c7a4", fontFamily: font.bold, fontSize: 12, letterSpacing: 1 },
  heroTitle: { marginTop: 6, color: colors.white, fontFamily: font.bold, fontSize: 24, lineHeight: 30 },
  heroPrice: { marginTop: 8, color: colors.white, fontFamily: font.bold, fontSize: 16 },
  heroNote: { marginTop: 4, color: "#f6c7a4", fontFamily: font.regular, fontSize: 13 },
  toolbar: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 14, gap: 8 },
  tiers: { flexDirection: "row", backgroundColor: colors.cream, borderRadius: 999, padding: 4 },
  tier: { borderRadius: 999, paddingHorizontal: 16, paddingVertical: 8 },
  tierOn: { backgroundColor: colors.orange },
  tierLabel: { fontFamily: font.bold, color: colors.orangeDeep, fontSize: 13 },
  tierLabelOn: { color: colors.white },
  filter: { flex: 1, textAlign: "right", fontFamily: font.medium, color: colors.orangeDeep },
  grid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between" },
  error: { color: colors.danger, fontFamily: font.medium, marginBottom: 8 },
  empty: { textAlign: "center", color: colors.muted, fontFamily: font.regular, marginTop: 12 },
  more: { alignSelf: "center", marginTop: 8, borderRadius: 999, borderWidth: 1, borderColor: colors.orange, paddingHorizontal: 18, paddingVertical: 10 },
  moreLabel: { color: colors.orange, fontFamily: font.bold },
});
