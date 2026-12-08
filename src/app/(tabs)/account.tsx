import { Image } from "expo-image";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { AppHeader } from "@/components/AppHeader";
import { colors, font } from "@/constants/brand";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";
import { deliveryLabel, formatMoney, paymentLabel } from "@/lib/format";
import type { Order } from "@/lib/types";

export default function AccountScreen() {
  const { user, token, ready, logout, deleteAccount } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [deleting, setDeleting] = useState(false);

  function confirmDelete() {
    Alert.alert(
      "Delete your account?",
      user?.accountType === "seller"
        ? "This deletes your Lensh account, your shop and all your listings. You cannot undo this."
        : "This deletes your Lensh account, saved items and reviews. You cannot undo this.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete account",
          style: "destructive",
          onPress: async () => {
            setDeleting(true);
            try {
              await deleteAccount();
              Alert.alert("Account deleted", "Your Lensh account has been deleted.");
            } catch (error) {
              Alert.alert("Could not delete account", error instanceof Error ? error.message : "Try again in a few minutes.");
            } finally {
              setDeleting(false);
            }
          },
        },
      ],
    );
  }

  useFocusEffect(useCallback(() => {
    if (!token) {
      setOrders([]);
      return;
    }
    api<{ data: Order[] }>("/marketplace-orders/mine", { token })
      .then((result) => setOrders(result.data || []))
      .catch(() => setOrders([]));
  }, [token]));

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <AppHeader />
      <ScrollView style={styles.list} contentContainerStyle={styles.content}>
        <Pressable onPress={() => router.navigate("/")}><Text style={styles.home}>Back home</Text></Pressable>
        <Text style={styles.title}>Account</Text>
        {!ready ? <Text style={styles.muted}>Loading…</Text> : null}
        {ready && !user ? (
          <View style={styles.card}>
            <Text style={styles.lead}>Log in to see your orders and check out.</Text>
            <Pressable style={styles.button} onPress={() => router.push("/login")}><Text style={styles.buttonLabel}>Log in</Text></Pressable>
            <Pressable style={styles.outline} onPress={() => router.push("/register")}><Text style={styles.outlineLabel}>Create account</Text></Pressable>
            <Pressable style={styles.outline} onPress={() => router.push("/seller-register")}><Text style={styles.outlineLabel}>Sell on Lensh</Text></Pressable>
            <Pressable onPress={() => router.push("/guide")}><Text style={styles.logout}>User guide</Text></Pressable>
            <Pressable onPress={() => router.push("/terms/buyers")}><Text style={styles.logout}>Buyer terms</Text></Pressable>
            <Pressable onPress={() => router.push("/terms/sellers")}><Text style={styles.logout}>Seller terms</Text></Pressable>
            <Pressable onPress={() => router.push("/privacy")}><Text style={styles.logout}>Privacy policy</Text></Pressable>
          </View>
        ) : null}
        {user ? (
          <>
            <View style={styles.card}>
              <Text style={styles.name}>{user.fullName || user.username}</Text>
              <Text style={styles.muted}>{user.email}</Text>
              {user.accountType === "seller" ? (
                <Pressable style={styles.button} onPress={() => router.push("/seller")}>
                  <Text style={styles.buttonLabel}>Seller dashboard</Text>
                </Pressable>
              ) : (
                <Pressable style={styles.outline} onPress={() => router.push("/seller-register")}>
                  <Text style={styles.outlineLabel}>Open a seller shop</Text>
                </Pressable>
              )}
              <Pressable onPress={() => router.push("/guide")}><Text style={styles.logout}>User guide</Text></Pressable>
              <Pressable onPress={() => router.push("/terms/buyers")}><Text style={styles.logout}>Buyer terms</Text></Pressable>
              <Pressable onPress={() => router.push("/terms/sellers")}><Text style={styles.logout}>Seller terms</Text></Pressable>
              <Pressable onPress={() => router.push("/privacy")}><Text style={styles.logout}>Privacy policy</Text></Pressable>
              {user.isMarketplaceAdmin ? <Text style={styles.note}>Admin tools stay on the Lensh website.</Text> : null}
              <Pressable onPress={logout}><Text style={styles.logout}>Log out</Text></Pressable>
              {user.isMarketplaceAdmin ? null : (
                <Pressable onPress={confirmDelete} disabled={deleting} accessibilityRole="button">
                  <Text style={styles.danger}>{deleting ? "Deleting account…" : "Delete account"}</Text>
                </Pressable>
              )}
            </View>
            <Text style={styles.section}>My orders</Text>
            {orders.map((order) => (
              <View key={order.id} style={styles.order}>
                <View style={styles.thumb}>{order.productImage ? <Image source={{ uri: order.productImage }} style={styles.image} contentFit="cover" /> : null}</View>
                <View style={styles.info}>
                  <Text style={styles.orderName}>{order.quantity} × {order.productName}{order.size ? ` · ${order.size}` : ""}</Text>
                  <Text style={styles.muted}>{order.sellerName} · {deliveryLabel(order.deliveryStatus)}</Text>
                  <Text style={styles.muted}>{paymentLabel(order.paymentMethod)}</Text>
                  <Text style={styles.price}>{formatMoney(order.amount, order.currency)}</Text>
                </View>
              </View>
            ))}
            {orders.length === 0 ? <Text style={styles.muted}>You have not bought anything yet.</Text> : null}
          </>
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  list: { flex: 1 },
  content: { padding: 20, gap: 12, paddingBottom: 32 },
  home: { fontFamily: font.bold, color: colors.orange },
  title: { fontFamily: font.bold, fontSize: 28, color: colors.ink },
  card: { backgroundColor: colors.white, borderRadius: 20, padding: 16, borderWidth: 1, borderColor: "#f4e6dc", gap: 10 },
  lead: { fontFamily: font.regular, color: colors.ink, lineHeight: 22 },
  name: { fontFamily: font.bold, fontSize: 20, color: colors.ink },
  muted: { fontFamily: font.regular, color: colors.muted, lineHeight: 20 },
  note: { fontFamily: font.medium, color: colors.orangeDeep },
  logout: { fontFamily: font.bold, color: colors.orange },
  danger: { fontFamily: font.bold, color: "#c62828" },
  button: { height: 48, borderRadius: 24, backgroundColor: colors.orange, alignItems: "center", justifyContent: "center" },
  buttonLabel: { color: colors.white, fontFamily: font.bold },
  outline: { height: 48, borderRadius: 24, borderWidth: 1, borderColor: colors.orange, alignItems: "center", justifyContent: "center" },
  outlineLabel: { color: colors.orange, fontFamily: font.bold },
  section: { marginTop: 8, fontFamily: font.bold, fontSize: 18, color: colors.orangeDeep },
  order: { flexDirection: "row", gap: 12, backgroundColor: colors.white, borderRadius: 18, padding: 12, borderWidth: 1, borderColor: "#f4e6dc" },
  thumb: { width: 64, height: 64, borderRadius: 12, backgroundColor: colors.paper, overflow: "hidden" },
  image: { width: "100%", height: "100%" },
  info: { flex: 1 },
  orderName: { fontFamily: font.bold, color: colors.ink },
  price: { marginTop: 4, fontFamily: font.bold, color: colors.orange },
});
