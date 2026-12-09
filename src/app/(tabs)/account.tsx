import Ionicons from "@expo/vector-icons/Ionicons";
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

type IconName = keyof typeof Ionicons.glyphMap;

const HELP_LINKS: { label: string; icon: IconName; href: "/guide" | "/terms/buyers" | "/terms/sellers" | "/privacy" }[] = [
  { label: "User guide", icon: "book-outline", href: "/guide" },
  { label: "Buyer terms", icon: "document-text-outline", href: "/terms/buyers" },
  { label: "Seller terms", icon: "briefcase-outline", href: "/terms/sellers" },
  { label: "Privacy policy", icon: "shield-checkmark-outline", href: "/privacy" },
];

function Row({ icon, label, onPress, danger, last, disabled }: {
  icon: IconName;
  label: string;
  onPress: () => void;
  danger?: boolean;
  last?: boolean;
  disabled?: boolean;
}) {
  const tint = danger ? colors.danger : colors.orange;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      style={({ pressed }) => [styles.row, !last && styles.rowDivider, pressed && styles.rowPressed]}
    >
      <View style={[styles.rowIcon, danger && styles.rowIconDanger]}>
        <Ionicons name={icon} size={18} color={tint} />
      </View>
      <Text style={[styles.rowLabel, danger && { color: colors.danger }]}>{label}</Text>
      {danger ? null : <Ionicons name="chevron-forward" size={18} color={colors.muted} />}
    </Pressable>
  );
}

function HelpSection() {
  return (
    <>
      <Text style={styles.section}>Help & legal</Text>
      <View style={styles.list}>
        {HELP_LINKS.map((link, index) => (
          <Row key={link.href} icon={link.icon} label={link.label} onPress={() => router.push(link.href)} last={index === HELP_LINKS.length - 1} />
        ))}
      </View>
    </>
  );
}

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
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        <Pressable onPress={() => router.navigate("/")}><Text style={styles.home}>Back home</Text></Pressable>
        <Text style={styles.title}>Account</Text>
        {!ready ? <Text style={styles.muted}>Loading…</Text> : null}
        {ready && !user ? (
          <>
            <View style={styles.card}>
              <Text style={styles.lead}>Log in to see your orders and check out.</Text>
              <Pressable style={styles.button} onPress={() => router.push("/login")}><Text style={styles.buttonLabel}>Log in</Text></Pressable>
              <View style={styles.buttonRow}>
                <Pressable style={[styles.outline, styles.half]} onPress={() => router.push("/register")}><Text style={styles.outlineLabel}>Create account</Text></Pressable>
                <Pressable style={[styles.outline, styles.half]} onPress={() => router.push("/seller-register")}><Text style={styles.outlineLabel}>Sell on Lensh</Text></Pressable>
              </View>
            </View>
            <HelpSection />
          </>
        ) : null}
        {user ? (
          <>
            <View style={styles.card}>
              <View style={styles.profile}>
                <View style={styles.avatar}>
                  <Text style={styles.avatarLabel}>{(user.fullName || user.username || "?").trim().charAt(0).toUpperCase()}</Text>
                </View>
                <View style={styles.info}>
                  <Text style={styles.name} numberOfLines={1}>{user.fullName || user.username}</Text>
                  <Text style={styles.muted} numberOfLines={1}>{user.email}</Text>
                </View>
              </View>
              {user.accountType === "seller" ? (
                <Pressable style={styles.button} onPress={() => router.push("/seller")}>
                  <Text style={styles.buttonLabel}>Seller dashboard</Text>
                </Pressable>
              ) : (
                <Pressable style={styles.outline} onPress={() => router.push("/seller-register")}>
                  <Text style={styles.outlineLabel}>Open a seller shop</Text>
                </Pressable>
              )}
              {user.isMarketplaceAdmin ? <Text style={styles.note}>Admin tools stay on the Lensh website.</Text> : null}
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

            <HelpSection />

            <View style={[styles.list, styles.spaced]}>
              <Row icon="ban-outline" label="Blocked users" onPress={() => router.push("/blocked")} />
              <Row icon="log-out-outline" label="Log out" onPress={logout} last={Boolean(user.isMarketplaceAdmin)} />
              {user.isMarketplaceAdmin ? null : (
                <Row icon="trash-outline" label={deleting ? "Deleting account…" : "Delete account"} onPress={confirmDelete} disabled={deleting} danger last />
              )}
            </View>
          </>
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  scroll: { flex: 1 },
  content: { padding: 20, gap: 12, paddingBottom: 96 },
  home: { fontFamily: font.bold, color: colors.orange },
  title: { fontFamily: font.bold, fontSize: 28, color: colors.ink },
  card: { backgroundColor: colors.white, borderRadius: 20, padding: 16, borderWidth: 1, borderColor: "#f4e6dc", gap: 14 },
  lead: { fontFamily: font.regular, color: colors.ink, lineHeight: 22 },
  profile: { flexDirection: "row", alignItems: "center", gap: 12 },
  avatar: { width: 52, height: 52, borderRadius: 26, backgroundColor: colors.cream, alignItems: "center", justifyContent: "center" },
  avatarLabel: { fontFamily: font.bold, fontSize: 22, color: colors.orange },
  name: { fontFamily: font.bold, fontSize: 20, color: colors.ink },
  muted: { fontFamily: font.regular, color: colors.muted, lineHeight: 20 },
  note: { fontFamily: font.medium, color: colors.orangeDeep },
  button: { height: 48, borderRadius: 24, backgroundColor: colors.orange, alignItems: "center", justifyContent: "center" },
  buttonLabel: { color: colors.white, fontFamily: font.bold },
  buttonRow: { flexDirection: "row", gap: 10 },
  half: { flex: 1 },
  outline: { height: 48, borderRadius: 24, borderWidth: 1, borderColor: colors.orange, alignItems: "center", justifyContent: "center", paddingHorizontal: 12 },
  outlineLabel: { color: colors.orange, fontFamily: font.bold },
  section: { marginTop: 8, fontFamily: font.bold, fontSize: 18, color: colors.orangeDeep },
  spaced: { marginTop: 8 },
  list: { backgroundColor: colors.white, borderRadius: 20, borderWidth: 1, borderColor: "#f4e6dc", overflow: "hidden" },
  row: { flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 16, minHeight: 54 },
  rowDivider: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.line },
  rowPressed: { backgroundColor: colors.paper },
  rowIcon: { width: 32, height: 32, borderRadius: 10, backgroundColor: colors.cream, alignItems: "center", justifyContent: "center" },
  rowIconDanger: { backgroundColor: "#fdecec" },
  rowLabel: { flex: 1, fontFamily: font.medium, fontSize: 16, color: colors.ink },
  order: { flexDirection: "row", gap: 12, backgroundColor: colors.white, borderRadius: 18, padding: 12, borderWidth: 1, borderColor: "#f4e6dc" },
  thumb: { width: 64, height: 64, borderRadius: 12, backgroundColor: colors.paper, overflow: "hidden" },
  image: { width: "100%", height: "100%" },
  info: { flex: 1 },
  orderName: { fontFamily: font.bold, color: colors.ink },
  price: { marginTop: 4, fontFamily: font.bold, color: colors.orange },
});
