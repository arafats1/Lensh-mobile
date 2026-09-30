import { Image } from "expo-image";
import { Link } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, font } from "@/constants/brand";
import { formatMoney } from "@/lib/format";
import type { Product } from "@/lib/types";

export function ProductTile({ product }: { product: Product }) {
  return (
    <Link href={{ pathname: "/product/[id]", params: { id: product.id } }} asChild>
      <Pressable style={styles.card}>
        <View style={styles.imageWrap}>
          {product.image ? (
            <Image source={{ uri: product.image }} style={styles.image} contentFit="cover" />
          ) : null}
        </View>
        <Text style={styles.name} numberOfLines={2}>{product.name}</Text>
        <Text style={styles.seller} numberOfLines={1}>{product.sellerName}</Text>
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
  seller: {
    marginTop: 2,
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
