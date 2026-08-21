import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, fontFamily, radius } from "@/theme/tokens";
import { formatCurrency } from "@/utils/format";
import type { Product } from "@/types/models";

export interface ProductCardProps {
  product: Product;
  onPress: () => void;
}

export function ProductCard({ product, onPress }: ProductCardProps) {
  const outOfStock = (product.stock ?? 0) <= 0;
  return (
    <Pressable onPress={onPress} style={styles.card}>
      <View style={styles.thumb}>
        <Text style={styles.thumbLabel} numberOfLines={2}>
          {product.type}
        </Text>
        <View style={[styles.badge, product.type === "MODEL" && styles.badgeAccent]}>
          <Text style={[styles.badgeText, product.type === "MODEL" && { color: colors.accentOn }]}>
            {product.type}
          </Text>
        </View>
      </View>
      <View style={styles.body}>
        <Text style={styles.name} numberOfLines={1}>
          {product.name}
        </Text>
        <Text style={styles.sku} numberOfLines={1}>
          {product.sku}
        </Text>
        <View style={styles.footer}>
          <Text style={styles.price}>{formatCurrency(product.discountedPrice || product.basePrice)}</Text>
          <Text style={[styles.stock, outOfStock && { color: colors.danger }]}>{product.stock ?? 0}</Text>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    overflow: "hidden",
  },
  thumb: {
    height: 118,
    backgroundColor: "#232327",
    alignItems: "center",
    justifyContent: "center",
    padding: 10,
  },
  thumbLabel: { fontFamily: fontFamily.mono, fontSize: 9, color: "#6B6B74", textAlign: "center" },
  badge: {
    position: "absolute",
    top: 9,
    left: 9,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 5,
    backgroundColor: "rgba(0,0,0,0.6)",
    borderWidth: 1,
    borderColor: colors.border,
  },
  badgeAccent: { backgroundColor: colors.accent, borderColor: colors.accent },
  badgeText: { fontFamily: fontFamily.mono, fontSize: 8.5, color: colors.textSecondary, fontWeight: "700" },
  body: { padding: 11, paddingTop: 11, gap: 8 },
  name: { color: colors.textPrimary, fontSize: 13, fontWeight: "600" },
  sku: { fontFamily: fontFamily.mono, fontSize: 10.5, color: colors.textMuted },
  footer: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 2 },
  price: { fontFamily: fontFamily.monoBold, fontSize: 13, color: colors.textPrimary },
  stock: { fontFamily: fontFamily.mono, fontSize: 11, color: colors.textMuted },
});

export default ProductCard;
