import { Pressable, StyleSheet, Text, View } from "react-native";
import { useTranslation } from "@/hooks/useTranslation";
import { colors, fontFamily, radius, spacing } from "@/theme/tokens";
import { formatNumber } from "@/utils/format";
import type { Product } from "@/types/models";

export interface StockRowProps {
  product: Product;
  onPress: () => void;
}

const LOW_STOCK_THRESHOLD = 10;

export function StockRow({ product, onPress }: StockRowProps) {
  const { t } = useTranslation();
  const stock = product.stock ?? 0;
  const low = stock <= LOW_STOCK_THRESHOLD;
  const cap = Math.max(stock, LOW_STOCK_THRESHOLD * 4, 1);
  const pct = Math.min(100, Math.round((stock / cap) * 100));

  return (
    <Pressable onPress={onPress} style={[styles.card, low && styles.cardLow]}>
      <View style={styles.headRow}>
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text style={styles.name} numberOfLines={1}>
            {product.name}
          </Text>
          <Text style={[styles.sub, low && { color: colors.danger }]}>
            {low ? t("inventory.belowReorder") : t("inventory.inStock")} · SKU {product.sku}
          </Text>
        </View>
        <Text style={styles.qty}>{formatNumber(stock)}</Text>
      </View>
      <View style={styles.barTrack}>
        <View style={[styles.barFill, { width: `${pct}%`, backgroundColor: low ? colors.danger : colors.success }]} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 14,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  cardLow: { borderColor: colors.dangerCardBorder, backgroundColor: colors.dangerCard },
  headRow: { flexDirection: "row", alignItems: "center", gap: spacing.md },
  name: { color: colors.textPrimary, fontSize: 14, fontWeight: "600", marginBottom: 5 },
  sub: { fontFamily: fontFamily.mono, fontSize: 10.5, color: colors.textMuted },
  qty: { fontFamily: fontFamily.monoBold, fontSize: 14, color: colors.textPrimary },
  barTrack: { marginTop: 12, height: 4, borderRadius: 2, backgroundColor: "#2A2A2E", overflow: "hidden" },
  barFill: { height: "100%" },
});

export default StockRow;
