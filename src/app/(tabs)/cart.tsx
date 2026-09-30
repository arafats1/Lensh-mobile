import { Image } from "expo-image";
import { router } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { AppHeader } from "@/components/AppHeader";
import { colors, font } from "@/constants/brand";
import { lineId, useCart } from "@/context/CartContext";
import { formatMoney } from "@/lib/format";

export default function CartScreen() {
  const { items, setQuantity, removeItem } = useCart();
  const currency = items[0]?.currency || "UGX";
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <AppHeader />
      <Text style={styles.title}>Cart</Text>
      <ScrollView style={styles.list} contentContainerStyle={styles.content}>
        {items.map((item) => (
          <View key={lineId(item)} style={styles.row}>
            <View style={styles.thumb}>{item.image ? <Image source={{ uri: item.image }} style={styles.image} contentFit="cover" /> : null}</View>
            <View style={styles.info}>
              <Text style={styles.name}>{item.quantity} × {item.name}{item.size ? ` (${item.size})` : ""}</Text>
              <Text style={styles.seller}>{item.sellerName}</Text>
              <Text style={styles.price}>{formatMoney(item.price * item.quantity, item.currency)}</Text>
              <View style={styles.actions}>
                <Pressable style={styles.qty} onPress={() => setQuantity(lineId(item), item.quantity - 1)}><Text style={styles.qtyLabel}>−</Text></Pressable>
                <Text style={styles.qtyValue}>{item.quantity}</Text>
                <Pressable style={styles.qty} onPress={() => setQuantity(lineId(item), item.quantity + 1)}><Text style={styles.qtyLabel}>+</Text></Pressable>
                <Pressable onPress={() => removeItem(lineId(item))}><Text style={styles.remove}>Remove</Text></Pressable>
              </View>
            </View>
          </View>
        ))}
        {items.length === 0 ? <Text style={styles.empty}>Your cart is empty. Browse the shop and add something you like.</Text> : null}
      </ScrollView>
      {items.length ? (
        <View style={styles.footer}>
          <Text style={styles.total}>{formatMoney(total, currency)}</Text>
          <Pressable style={styles.button} onPress={() => router.push("/checkout")}>
            <Text style={styles.buttonLabel}>Checkout</Text>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  list: { flex: 1 },
  title: { fontFamily: font.bold, fontSize: 28, color: colors.ink, paddingHorizontal: 16, paddingTop: 8 },
  content: { padding: 16, gap: 12 },
  row: { flexDirection: "row", gap: 12, backgroundColor: colors.white, borderRadius: 18, padding: 12, borderWidth: 1, borderColor: "#f4e6dc" },
  thumb: { width: 84, height: 84, borderRadius: 14, backgroundColor: colors.paper, overflow: "hidden" },
  image: { width: "100%", height: "100%" },
  info: { flex: 1 },
  name: { fontFamily: font.bold, color: colors.ink, fontSize: 15 },
  seller: { marginTop: 2, fontFamily: font.regular, color: colors.muted, fontSize: 13 },
  price: { marginTop: 4, fontFamily: font.bold, color: colors.orange },
  actions: { marginTop: 8, flexDirection: "row", alignItems: "center", gap: 8 },
  qty: { width: 32, height: 32, borderRadius: 16, borderWidth: 1, borderColor: colors.line, alignItems: "center", justifyContent: "center" },
  qtyLabel: { fontFamily: font.bold, color: colors.orangeDeep, fontSize: 18 },
  qtyValue: { fontFamily: font.bold, minWidth: 16, textAlign: "center" },
  remove: { marginLeft: 8, fontFamily: font.medium, color: colors.muted },
  empty: { marginTop: 24, textAlign: "center", color: colors.muted, fontFamily: font.regular, lineHeight: 22 },
  footer: { padding: 16, borderTopWidth: 1, borderTopColor: colors.line, backgroundColor: colors.white, gap: 10 },
  total: { fontFamily: font.bold, fontSize: 18, color: colors.orangeDeep },
  button: { height: 50, borderRadius: 25, backgroundColor: colors.orange, alignItems: "center", justifyContent: "center" },
  buttonLabel: { color: colors.white, fontFamily: font.bold, fontSize: 16 },
});
