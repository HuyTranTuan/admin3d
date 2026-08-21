import { useCallback, useEffect, useState } from "react";
import { RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { useTranslation } from "@/hooks/useTranslation";
import { productService } from "@/services/productService";
import { StockRow } from "@/components/inventory/StockRow";
import { EmptyState } from "@/components/ui/EmptyState";
import { LoadingState } from "@/components/ui/LoadingState";
import { colors, spacing, fontFamily } from "@/theme/tokens";
import type { Product } from "@/types/models";

const LOW_STOCK_THRESHOLD = 10;

export function InventoryScreen() {
  const { t } = useTranslation();
  const [items, setItems] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    // No dedicated low-stock endpoint — fetch a broad page and filter client-side by stock.
    const res: any = await productService.listProducts({ limit: 100, sortBy: "stock", order: "asc" }).catch(() => null);
    const list: Product[] = Array.isArray(res) ? res : res?.data || [];
    setItems(list.filter((p) => (p.stock ?? 0) <= LOW_STOCK_THRESHOLD));
  }, []);

  useEffect(() => {
    setLoading(true);
    load().finally(() => setLoading(false));
  }, [load]);

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  if (loading) return <LoadingState />;

  return (
    <ScrollView
      style={{ flex: 1 }}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.accent} />}
    >
      <View style={styles.header}>
        <Text style={styles.title}>{t("inventory.title")}</Text>
        <Text style={styles.meta}>{t("inventory.lowLabel", { count: items.length })}</Text>
      </View>

      <View style={styles.list}>
        {items.length === 0 ? (
          <EmptyState message={t("inventory.empty")} />
        ) : (
          items.map((product) => (
            <StockRow key={product.id} product={product} onPress={() => router.push(`/(app)/product/${product.slug}`)} />
          ))
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { paddingVertical: spacing.lg, paddingBottom: 40 },
  header: {
    paddingHorizontal: spacing.xl,
    paddingBottom: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  title: { color: colors.textPrimary, fontSize: 15, fontWeight: "600" },
  meta: { fontFamily: fontFamily.mono, fontSize: 11, color: colors.danger },
  list: { paddingHorizontal: spacing.xl, paddingTop: 10, gap: 10 },
});

export default InventoryScreen;
