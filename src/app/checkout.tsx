import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { WebView } from "react-native-webview";
import { AppHeader } from "@/components/AppHeader";
import { colors, font } from "@/constants/brand";
import { useAuth } from "@/context/AuthContext";
import { takeBuyNow, useCart } from "@/context/CartContext";
import { api } from "@/lib/api";
import { formatMoney } from "@/lib/format";

export default function CheckoutScreen() {
  const { buy } = useLocalSearchParams<{ buy?: string }>();
  const buyNow = buy === "now";
  const { user, token } = useAuth();
  const { items: cartItems, clear, clearBuyNow } = useCart();
  const staged = buyNow ? takeBuyNow() : null;
  const items = buyNow ? (staged ? [staged] : []) : cartItems;
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const [name, setName] = useState(user?.fullName || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [address, setAddress] = useState("");
  const [payment, setPayment] = useState<"pesapal" | "pay_on_delivery">("pesapal");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState<"paid" | "cod" | "">("");
  const [payUrl, setPayUrl] = useState("");
  const [trackingId, setTrackingId] = useState("");

  useEffect(() => {
    if (user?.fullName && !name) setName(user.fullName);
    if (user?.phone && !phone) setPhone(user.phone);
  }, [user, name, phone]);

  function finishPaid() {
    clear();
    clearBuyNow();
    setPayUrl("");
    setTrackingId("");
    setPending(false);
    setDone("paid");
  }

  useEffect(() => {
    if (!payUrl || !trackingId) return;
    let stopped = false;
    let checking = false;
    async function check() {
      if (stopped || checking) return;
      checking = true;
      try {
        const result = await api<{ data?: { paid?: boolean; status?: string } }>("/marketplace-orders/pesapal/confirm", {
          method: "POST",
          body: { orderTrackingId: trackingId },
        });
        if (stopped) return;
        if (result.data?.paid) {
          stopped = true;
          finishPaid();
          return;
        }
        const status = String(result.data?.status || "").toUpperCase();
        if (status === "FAILED" || status === "INVALID" || status === "REVERSED") {
          stopped = true;
          setPayUrl("");
          setTrackingId("");
          setError(`Payment ${status.toLowerCase()}.`);
        }
      } catch {
        // Pesapal can still be processing the payment.
      } finally {
        checking = false;
      }
    }
    const timer = setInterval(check, 2500);
    return () => {
      stopped = true;
      clearInterval(timer);
    };
  }, [payUrl, trackingId]);

  async function placeOrder() {
    if (!token) {
      router.push("/login");
      return;
    }
    if (!name.trim() || !phone.trim() || !address.trim()) {
      setError("Enter your name, phone, and delivery address.");
      return;
    }
    if (!items.length) {
      setError("Choose a product before checking out.");
      return;
    }
    setPending(true);
    setError("");
    try {
      const result = await api<{ meta?: { redirectUrl?: string; orderTrackingId?: string } }>("/marketplace-orders", {
        method: "POST",
        token,
        body: {
          contactName: name.trim(),
          deliveryPhone: phone.trim(),
          deliveryAddress: address.trim(),
          paymentMethod: payment,
          items: items.map((item) => ({ productId: item.id, quantity: item.quantity, size: item.size || "" })),
        },
      });
      if (payment === "pesapal") {
        if (!result.meta?.redirectUrl) {
          setError("Pesapal did not open. Try again in a moment.");
          setPending(false);
          return;
        }
        setTrackingId(result.meta.orderTrackingId || "");
        setPayUrl(result.meta.redirectUrl);
        setPending(false);
        return;
      }
      if (buyNow) clearBuyNow();
      else clear();
      setDone("cod");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not place the order");
    } finally {
      setPending(false);
    }
  }

  async function closePayment() {
    if (!trackingId) {
      setPayUrl("");
      return;
    }
    try {
      const result = await api<{ data?: { paid?: boolean } }>("/marketplace-orders/pesapal/confirm", {
        method: "POST",
        body: { orderTrackingId: trackingId },
      });
      if (result.data?.paid) {
        finishPaid();
        return;
      }
    } catch {
      // Leave checkout open if the payment is still pending.
    }
    setPayUrl("");
    setTrackingId("");
  }

  if (done) {
    return (
      <View style={styles.screen}>
        <StatusBar style="light" />
        <AppHeader />
        <View style={styles.done}>
          <Text style={styles.title}>{done === "paid" ? "Payment received" : "Order placed"}</Text>
          <Text style={styles.copy}>
            {done === "paid"
              ? "Your order is now being processed. You will be contacted by the seller to deliver your product."
              : "Your order is placed. Pay the seller when the product arrives."}
          </Text>
          <Pressable style={styles.primary} onPress={() => router.replace("/account")}><Text style={styles.primaryLabel}>View your orders</Text></Pressable>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <AppHeader />
      {!user ? (
        <View style={styles.done}>
          <Text style={styles.title}>Log in to check out</Text>
          <Pressable style={styles.primary} onPress={() => router.push("/login")}><Text style={styles.primaryLabel}>Log in</Text></Pressable>
          <Pressable onPress={() => router.navigate("/")}><Text style={styles.home}>Back home</Text></Pressable>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Text style={styles.heading}>Delivery</Text>
          <Text style={styles.copy}>Choose how you want to pay, then place the order.</Text>
          <TextInput value={name} onChangeText={setName} placeholder="Full name" placeholderTextColor="#a1a1aa" style={styles.input} />
          <TextInput value={phone} onChangeText={setPhone} placeholder="Phone to call on delivery" placeholderTextColor="#a1a1aa" keyboardType="phone-pad" style={styles.input} />
          <TextInput value={address} onChangeText={setAddress} placeholder="Delivery address" placeholderTextColor="#a1a1aa" multiline style={[styles.input, styles.area]} />
          <Text style={styles.label}>Payment</Text>
          <Pressable onPress={() => setPayment("pesapal")} style={[styles.choice, payment === "pesapal" && styles.choiceOn]}>
            <Text style={styles.choiceTitle}>Securely pay online</Text>
            <Text style={styles.choiceCopy}>Card or mobile money through Pesapal. MTN is selected by default. Choose Airtel or Visa if that is how you pay.</Text>
          </Pressable>
          <Pressable onPress={() => setPayment("pay_on_delivery")} style={[styles.choice, payment === "pay_on_delivery" && styles.choiceOn]}>
            <Text style={styles.choiceTitle}>Cash on delivery</Text>
            <Text style={styles.choiceCopy}>Pay the seller when the product arrives.</Text>
          </Pressable>
          <View style={styles.summary}>
            {items.map((item) => (
              <Text key={`${item.id}-${item.size}`} style={styles.line}>{item.quantity} × {item.name}{item.size ? ` (${item.size})` : ""} · {formatMoney(item.price * item.quantity, item.currency)}</Text>
            ))}
            {!items.length ? <Text style={styles.line}>No product selected.</Text> : null}
          </View>
          {error ? <Text style={styles.error}>{error}</Text> : null}
          <Pressable disabled={pending} style={styles.primary} onPress={placeOrder}>
            <Text style={styles.primaryLabel}>{pending ? "Placing order…" : payment === "pesapal" ? `Pay securely · ${formatMoney(total, items[0]?.currency || "UGX")}` : `Place order · ${formatMoney(total, items[0]?.currency || "UGX")}`}</Text>
          </Pressable>
        </ScrollView>
      )}
      <Modal visible={Boolean(payUrl)} animationType="slide" onRequestClose={closePayment}>
        <View style={styles.payScreen}>
          <View style={styles.payHead}>
            <Text style={styles.payTitle}>Pay securely</Text>
            <Pressable onPress={closePayment}><Text style={styles.home}>Close</Text></Pressable>
          </View>
          <Text style={styles.payNote}>MTN is the default selected payment method. If you pay with Airtel, select Airtel at the top, then enter your Airtel number. You can also select Visa.</Text>
          {payUrl ? (
            <WebView
              source={{ uri: payUrl }}
              style={styles.web}
              startInLoadingState
              renderLoading={() => <ActivityIndicator color={colors.orange} style={styles.loader} />}
              onNavigationStateChange={(nav) => {
                if (nav.url.includes("OrderTrackingId") || nav.url.includes("/checkout/result")) {
                  const match = nav.url.match(/OrderTrackingId=([^&]+)/);
                  if (match?.[1]) setTrackingId(decodeURIComponent(match[1]));
                }
              }}
            />
          ) : null}
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  content: { padding: 16, paddingBottom: 40, gap: 10 },
  done: { flex: 1, padding: 24, justifyContent: "center", gap: 12 },
  heading: { fontFamily: font.bold, fontSize: 26, color: colors.ink },
  title: { fontFamily: font.bold, fontSize: 26, color: colors.ink },
  copy: { fontFamily: font.regular, color: colors.muted, lineHeight: 22 },
  input: { height: 48, borderRadius: 14, borderWidth: 1, borderColor: "#e4e4e7", backgroundColor: colors.white, paddingHorizontal: 14, fontFamily: font.regular, fontSize: 16, color: colors.ink },
  area: { height: 110, paddingTop: 12, textAlignVertical: "top" },
  label: { marginTop: 6, fontFamily: font.bold, color: colors.ink },
  choice: { borderRadius: 16, borderWidth: 1, borderColor: "#e4e4e7", backgroundColor: colors.white, padding: 14 },
  choiceOn: { borderColor: colors.orange, backgroundColor: colors.cream },
  choiceTitle: { fontFamily: font.bold, color: colors.ink },
  choiceCopy: { marginTop: 4, fontFamily: font.regular, color: colors.muted, lineHeight: 20 },
  summary: { marginTop: 6, borderRadius: 16, backgroundColor: colors.cream, padding: 14, gap: 6 },
  line: { fontFamily: font.medium, color: colors.orangeDeep },
  error: { color: colors.danger, fontFamily: font.medium },
  home: { textAlign: "center", color: colors.orange, fontFamily: font.bold },
  primary: { marginTop: 8, height: 52, borderRadius: 26, backgroundColor: colors.orange, alignItems: "center", justifyContent: "center" },
  primaryLabel: { color: colors.white, fontFamily: font.bold, fontSize: 15, textAlign: "center" },
  payScreen: { flex: 1, backgroundColor: colors.white },
  payHead: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 16, paddingTop: 54, paddingBottom: 10 },
  payTitle: { fontFamily: font.bold, fontSize: 18, color: colors.ink },
  payNote: { marginHorizontal: 16, marginBottom: 8, borderRadius: 12, backgroundColor: colors.cream, padding: 12, fontFamily: font.regular, color: colors.ink, lineHeight: 20 },
  web: { flex: 1 },
  loader: { marginTop: 24 },
});
