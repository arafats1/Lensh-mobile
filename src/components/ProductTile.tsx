import { Image } from "expo-image";
import { Link } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { VerifiedBadge } from "@/components/VerifiedBadge";
import { colors, font } from "@/constants/brand";
import { formatMoney } from "@/lib/format";
import type { Product } from "@/lib/types";

export function ProductTile({ product, fill = false }: { product: Product; fill?: boolean }) {
  return (
    <Link href={{ pathname: "/product/[id]", params: { id: product.id } }} asChild>
      <Pressable style={StyleSheet.flatten([styles.card, fill && styles.cardFill])}>
        <View style={styles.imageWrap}>
          {product.image ? (
            <Image source={{ uri: product.image }} style={styles.image} contentFit="cover" />
          ) : null}
        </View>
        <Text style={styles.name} numberOfLines={2}>{product.name}</Text>
        {product.sellerName ? (
          <View style={styles.sellerRow}>
            <Text style={styles.seller} numberOfLines={1}>{product.sellerName}</Text>
            {product.sellerVerified ? <VerifiedBadge size={14} /> : null}
          </View>
        ) : null}
        <Text style={styles.price}>{formatMoney(product.price, product.currency)}</Text>
        {product.compareAtPrice && product.compareAtPrice > product.price ? (
          <Text style={styles.old}>{formatMoney(product.compareAtPrice, product.currency)}</Text>
        ) : null}
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  card: {
    width: "48%",
    marginBottom: 12,
    borderRadius: 18,
    backgroundColor: colors.white,
    padding: 10,
    borderWidth: 1,
    borderColor: "#f4e6dc",
  },
  cardFill: { width: "100%", marginBottom: 0 },
  imageWrap: {
    height: 140,
    borderRadius: 14,
    backgroundColor: colors.paper,
    overflow: "hidden",
  },
  image: { width: "100%", height: "100%" },
  name: {
    marginTop: 8,
    fontFamily: font.bold,
    fontSize: 14,
    color: colors.ink,
    minHeight: 36,
  },
  sellerRow: { marginTop: 2, flexDirection: "row", alignItems: "center", gap: 4 },
  seller: {
    flexShrink: 1,
    fontFamily: font.regular,
    fontSize: 12,
    color: colors.muted,
  },
  price: {
    marginTop: 6,
    fontFamily: font.bold,
    fontSize: 14,
    color: colors.orange,
  },
  old: {
    fontFamily: font.regular,
    fontSize: 12,
    color: colors.muted,
    textDecorationLine: "line-through",
  },
});
