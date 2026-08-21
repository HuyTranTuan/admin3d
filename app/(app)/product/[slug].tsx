import { useCallback, useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTranslation } from "@/hooks/useTranslation";
import { productService } from "@/services/productService";
import { DetailHeader } from "@/components/shell/DetailHeader";
import { LoadingState } from "@/components/ui/LoadingState";
import { EmptyState } from "@/components/ui/EmptyState";
import { colors, fontFamily, radius, spacing } from "@/theme/tokens";
import { formatCurrency, formatNumber } from "@/utils/format";
import type { Product } from "@/types/models";

export default function ProductDetailScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const { t } = useTranslation();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const load = useCallback(async () => {
    setError(false);
    try {
      const data = await productService.getProductBySlug(String(slug));
      setProduct(data);
    } catch {
      setError(true);
    }
  }, [slug]);

  useEffect(() => {
    setLoading(true);
    load().finally(() => setLoading(false));
  }, [load]);

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <DetailHeader kicker={t("product.type")} title={product?.name || String(slug)} />

      {loading ? (
        <LoadingState />
      ) : error || !product ? (
        <View style={{ padding: spacing.xl }}>
          <EmptyState message={t("product.notFound")} />
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.thumb}>
            <Text style={styles.thumbLabel}>{product.type}</Text>
          </View>

          <View style={styles.card}>
            <Row label={t("product.sku")} value={product.sku} />
            <Row label={t("product.type")} value={product.type} />
            <Row label={t("product.price")} value={formatCurrency(product.discountedPrice || product.basePrice)} strong />
            <Row
              label={t("product.stock")}
              value={formatNumber(product.stock)}
              danger={(product.stock ?? 0) <= 0}
            />
          </View>

          {!!product.description && (
            <View style={styles.card}>
              <Text style={styles.cardLabel}>{t("product.description")}</Text>
              <Text style={styles.bodyText}>{product.description}</Text>
            </View>
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

function Row({
  label,
  value,
  strong,
  danger,
}: {
  label: string;
  value: string | number | undefined;
  strong?: boolean;
  danger?: boolean;
}) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={[styles.rowValue, strong && styles.rowValueStrong, danger && { color: colors.danger }]}>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surface },
  content: { padding: spacing.xl, gap: 14, backgroundColor: colors.bg, flexGrow: 1 },
  thumb: {
    height: 170,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: "#232327",
    alignItems: "center",
    justifyContent: "center",
  },
  thumbLabel: { fontFamily: fontFamily.mono, fontSize: 11, color: colors.textSecondary },
  card: {
    padding: 15,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    gap: 12,
  },
  cardLabel: {
    fontFamily: fontFamily.mono,
    fontSize: 10,
    letterSpacing: 1.4,
    color: colors.textMuted,
    textTransform: "uppercase",
    marginBottom: 4,
  },
  bodyText: { color: "#E4E4E7", fontSize: 13.5, lineHeight: 20 },
  row: { flexDirection: "row", alignItems: "baseline", justifyContent: "space-between", gap: 14 },
  rowLabel: { color: colors.textMuted, fontSize: 12 },
  rowValue: { fontFamily: fontFamily.mono, fontSize: 12, color: colors.textPrimary, textAlign: "right" },
  rowValueStrong: { fontSize: 16, fontWeight: "700" },
});
