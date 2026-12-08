import { Image } from "expo-image";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { AppHeader } from "@/components/AppHeader";
import { colors, font } from "@/constants/brand";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";
import { deliveryLabel, formatMoney, paymentLabel } from "@/lib/format";
import type { Order } from "@/lib/types";

export default function SellerOrdersScreen() {
  const { user, token } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(useCallback(() => {
    if (!token || user?.accountType !== "seller") {
      setLoading(false);
      return;
    }
    api<{ data: Order[] }>("/marketplace-orders/seller", { token })
      .then((result) => setOrders(result.data || []))
      .catch(() => setOrders([]))
      .finally(() => setLoading(false));
  }, [token, user?.accountType]));

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <AppHeader />
      <ScrollView contentContainerStyle={styles.pad}>
        <Pressable onPress={() => router.push("/seller")}><Text style={styles.back}>Dashboard</Text></Pressable>
        <Text style={styles.title}>Orders</Text>
        <Text style={styles.muted}>Buyer contact details stay with Lensh admin. Deliver the product shown on each order.</Text>
        {loading ? <ActivityIndicator color={colors.orange} /> : null}
        {orders.map((order) => (
          <View key={order.id} style={styles.card}>
            <View style={styles.thumb}>{order.productImage ? <Image source={{ uri: order.productImage }} style={styles.image} contentFit="cover" /> : null}</View>
            <View style={{ flex: 1, gap: 4 }}>
              <Text style={styles.name}>{order.quantity} × {order.productName}{order.size ? ` · ${order.size}` : ""}</Text>
              <Text style={styles.muted}>{deliveryLabel(order.deliveryStatus)}</Text>
              <Text style={styles.muted}>{paymentLabel(order.paymentMethod)}</Text>
              <Text style={styles.price}>{formatMoney(order.amount, order.currency)}</Text>
            </View>
          </View>
        ))}
        {!loading && orders.length === 0 ? <Text style={styles.muted}>No seller orders yet.</Text> : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  pad: { padding: 16, paddingBottom: 40, gap: 12 },
  back: { fontFamily: font.bold, color: colors.orange },
  title: { fontFamily: font.bold, fontSize: 28, color: colors.ink },
  muted: { fontFamily: font.regular, color: colors.muted, lineHeight: 20 },
  card: { flexDirection: "row", gap: 12, backgroundColor: colors.white, borderRadius: 18, padding: 12, borderWidth: 1, borderColor: "#f4e6dc" },
  thumb: { width: 64, height: 64, borderRadius: 12, backgroundColor: colors.paper, overflow: "hidden" },
  image: { width: "100%", height: "100%" },
  name: { fontFamily: font.bold, color: colors.ink },
  price: { fontFamily: font.bold, color: colors.orange },
});
