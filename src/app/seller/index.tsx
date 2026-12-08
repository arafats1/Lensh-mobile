import { Image } from "expo-image";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { AppHeader } from "@/components/AppHeader";
import { colors, font } from "@/constants/brand";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";
import { deliveryLabel, formatMoney } from "@/lib/format";
import type { Order, Product } from "@/lib/types";

export default function SellerDashboardScreen() {
  const { user, token, ready } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [owed, setOwed] = useState(0);
  const [loading, setLoading] = useState(true);

  useFocusEffect(useCallback(() => {
    if (!token || user?.accountType !== "seller") {
      setLoading(false);
      return;
    }
    setLoading(true);
    Promise.all([
      api<{ data: Product[] }>("/products/mine", { token }),
      api<{ data: Order[]; meta?: { revenue?: number; owed?: number } }>("/marketplace-orders/seller", { token }),
    ])
      .then(([listings, sales]) => {
        setProducts(listings.data || []);
        setOrders(sales.data || []);
        setOwed(Number(sales.meta?.owed || 0));
      })
      .catch(() => {
        setProducts([]);
        setOrders([]);
      })
      .finally(() => setLoading(false));
  }, [token, user?.accountType]));

  if (!ready || loading) {
    return (
      <View style={styles.screen}>
        <StatusBar style="light" />
        <AppHeader />
        <ActivityIndicator color={colors.orange} style={{ marginTop: 40 }} />
      </View>
    );
  }

  if (!user) {
    return (
      <View style={styles.screen}>
        <StatusBar style="light" />
        <AppHeader />
        <View style={styles.pad}>
          <Text style={styles.title}>Seller dashboard</Text>
          <Text style={styles.muted}>Log in with your seller account to manage products and orders.</Text>
          <Pressable style={styles.primary} onPress={() => router.push("/login")}><Text style={styles.primaryLabel}>Log in</Text></Pressable>
          <Pressable style={styles.secondary} onPress={() => router.push("/seller-register")}><Text style={styles.secondaryLabel}>Open a shop</Text></Pressable>
        </View>
      </View>
    );
  }

  if (user.accountType !== "seller") {
    return (
      <View style={styles.screen}>
        <StatusBar style="light" />
        <AppHeader />
        <View style={styles.pad}>
          <Text style={styles.title}>Seller dashboard</Text>
          <Text style={styles.muted}>This account is for shopping. Open a seller shop to list products.</Text>
          <Pressable style={styles.primary} onPress={() => router.push("/seller-register")}><Text style={styles.primaryLabel}>Open a shop</Text></Pressable>
        </View>
      </View>
    );
  }

  const revenue = orders.filter((order) => order.deliveryStatus === "delivered").reduce((sum, order) => sum + order.amount, 0);
  const pendingOrders = orders.filter((order) => order.deliveryStatus !== "delivered").length;

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <AppHeader />
      <ScrollView contentContainerStyle={styles.pad}>
        <Pressable onPress={() => router.navigate("/")}><Text style={styles.home}>Back home</Text></Pressable>
        <View style={styles.head}>
          <View style={{ flex: 1 }}>
            <Text style={styles.title}>{user.fullName || "Your shop"}</Text>
            <Text style={styles.muted}>Seller dashboard</Text>
          </View>
          <Pressable style={styles.add} onPress={() => router.push("/seller/product/new")}>
            <Text style={styles.primaryLabel}>Add product</Text>
          </Pressable>
        </View>
        <View style={styles.stats}>
          <Pressable style={styles.stat} onPress={() => router.push("/seller/listings")}>
            <Text style={styles.statValue}>{products.length}</Text>
            <Text style={styles.statLabel}>Listings</Text>
          </Pressable>
          <Pressable style={styles.stat} onPress={() => router.push("/seller/orders")}>
            <Text style={styles.statValue}>{pendingOrders}</Text>
            <Text style={styles.statLabel}>Open orders</Text>
          </Pressable>
          <View style={styles.stat}>
            <Text style={styles.statValue}>{formatMoney(revenue)}</Text>
            <Text style={styles.statLabel}>Sales</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statValue}>{formatMoney(owed)}</Text>
            <Text style={styles.statLabel}>Commission owed</Text>
          </View>
        </View>
        <View style={styles.links}>
          <Pressable style={styles.linkCard} onPress={() => router.push("/seller/listings")}><Text style={styles.linkTitle}>Listings</Text><Text style={styles.muted}>Add, edit, or remove products</Text></Pressable>
          <Pressable style={styles.linkCard} onPress={() => router.push("/seller/orders")}><Text style={styles.linkTitle}>Orders</Text><Text style={styles.muted}>See new buyer orders</Text></Pressable>
          <Pressable style={styles.linkCard} onPress={() => router.push("/guide?for=seller")}><Text style={styles.linkTitle}>Seller guide</Text><Text style={styles.muted}>Steps for selling on Lensh</Text></Pressable>
        </View>
        <Text style={styles.section}>Recent orders</Text>
        {orders.slice(0, 5).map((order) => (
          <View key={order.id} style={styles.order}>
            <View style={styles.thumb}>{order.productImage ? <Image source={{ uri: order.productImage }} style={styles.image} contentFit="cover" /> : null}</View>
            <View style={{ flex: 1 }}>
              <Text style={styles.orderName}>{order.quantity} × {order.productName}</Text>
              <Text style={styles.muted}>{deliveryLabel(order.deliveryStatus)}</Text>
              <Text style={styles.price}>{formatMoney(order.amount, order.currency)}</Text>
            </View>
          </View>
        ))}
        {orders.length === 0 ? <Text style={styles.muted}>No orders yet.</Text> : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  pad: { padding: 16, paddingBottom: 40, gap: 12 },
  home: { fontFamily: font.bold, color: colors.orange },
  head: { flexDirection: "row", alignItems: "center", gap: 10 },
  title: { fontFamily: font.bold, fontSize: 28, color: colors.ink },
  muted: { fontFamily: font.regular, color: colors.muted, lineHeight: 20 },
  add: { height: 42, borderRadius: 21, backgroundColor: colors.orange, paddingHorizontal: 14, alignItems: "center", justifyContent: "center" },
  primary: { height: 48, borderRadius: 24, backgroundColor: colors.orange, alignItems: "center", justifyContent: "center" },
  primaryLabel: { color: colors.white, fontFamily: font.bold },
  secondary: { height: 48, borderRadius: 24, borderWidth: 1.5, borderColor: colors.orange, alignItems: "center", justifyContent: "center" },
  secondaryLabel: { color: colors.orange, fontFamily: font.bold },
  stats: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  stat: { width: "48%", borderRadius: 18, backgroundColor: colors.cream, borderWidth: 1, borderColor: colors.line, padding: 14, gap: 4 },
  statValue: { fontFamily: font.bold, fontSize: 18, color: colors.orange },
  statLabel: { fontFamily: font.medium, color: colors.orangeDeep },
  links: { gap: 10 },
  linkCard: { borderRadius: 18, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line, padding: 14, gap: 4 },
  linkTitle: { fontFamily: font.bold, color: colors.ink, fontSize: 16 },
  section: { marginTop: 6, fontFamily: font.bold, fontSize: 18, color: colors.orangeDeep },
  order: { flexDirection: "row", gap: 12, backgroundColor: colors.white, borderRadius: 16, padding: 12, borderWidth: 1, borderColor: "#f4e6dc" },
  thumb: { width: 58, height: 58, borderRadius: 12, backgroundColor: colors.paper, overflow: "hidden" },
  image: { width: "100%", height: "100%" },
  orderName: { fontFamily: font.bold, color: colors.ink },
  price: { marginTop: 2, fontFamily: font.bold, color: colors.orange },
});
