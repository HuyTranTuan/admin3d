import { useCallback, useEffect, useState } from "react";
import { FlatList, StyleSheet, TextInput, View } from "react-native";
import { router } from "expo-router";
import { useDebounce } from "@/hooks/useDebounce";
import { useInfinityLoad } from "@/hooks/useInfinityLoad";
import { useTranslation } from "@/hooks/useTranslation";
import { productService } from "@/services/productService";
import { ProductCard } from "@/components/showroom/ProductCard";
import { Pill } from "@/components/ui/Pill";
import { EmptyState } from "@/components/ui/EmptyState";
import { LoadingState } from "@/components/ui/LoadingState";
import { colors, radius, spacing } from "@/theme/tokens";
import type { Product } from "@/types/models";

const PAGE_SIZE = 20;

export function ShowroomScreen() {
  const { t } = useTranslation();
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);
  const [type, setType] = useState("All");
  const [items, setItems] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);

  const filters = [
    { key: "All", label: t("showroom.filterAll") },
    { key: "MODEL", label: t("showroom.filterModel") },
    { key: "MATERIAL", label: t("showroom.filterMaterial") },
    { key: "TOOL", label: t("showroom.filterTool") },
    { key: "TOY", label: t("showroom.filterToy") },
    { key: "CUSTOM_TOY", label: t("showroom.filterCustomToy") },
  ];

  const fetchPage = useCallback(
    async (skip: number) => {
      const params: Record<string, unknown> = { limit: PAGE_SIZE, skip };
      if (type !== "All") params.type = type;
      if (debouncedSearch.trim()) params.search = debouncedSearch.trim();
      const res: any = await productService.listProducts(params);
      return Array.isArray(res) ? res : res?.data || [];
    },
    [type, debouncedSearch],
  );

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetchPage(0).then((list) => {
      if (cancelled) return;
      setItems(list);
      setHasMore(list.length === PAGE_SIZE);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [fetchPage]);

  const loadMore = useCallback(async () => {
    if (loadingMore || !hasMore || loading) return;
    setLoadingMore(true);
    const list = await fetchPage(items.length);
    setItems((prev) => [...prev, ...list]);
    setHasMore(list.length === PAGE_SIZE);
    setLoadingMore(false);
  }, [fetchPage, items.length, loadingMore, hasMore, loading]);

  const { onEndReached, onEndReachedThreshold } = useInfinityLoad({ enabled: hasMore, onReachEnd: loadMore });

  return (
    <View style={{ flex: 1 }}>
      <View style={styles.searchRow}>
        <View style={styles.searchBox}>
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder={t("showroom.searchPlaceholder")}
            placeholderTextColor={colors.textMuted}
            style={styles.searchInput}
          />
        </View>
      </View>

      <FlatList
        horizontal
        data={filters}
        keyExtractor={(f) => f.key}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterRow}
        renderItem={({ item }) => <Pill label={item.label} active={type === item.key} onPress={() => setType(item.key)} />}
        style={styles.filterList}
      />

      {loading ? (
        <LoadingState />
      ) : items.length === 0 ? (
        <View style={{ paddingHorizontal: spacing.xl }}>
          <EmptyState message={t("showroom.empty")} />
        </View>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(p) => String(p.id)}
          numColumns={2}
          columnWrapperStyle={styles.gridRow}
          contentContainerStyle={styles.grid}
          onEndReached={onEndReached}
          onEndReachedThreshold={onEndReachedThreshold}
          renderItem={({ item }) => (
            <ProductCard product={item} onPress={() => router.push(`/(app)/product/${item.slug}`)} />
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  searchRow: { flexDirection: "row", gap: 10, paddingHorizontal: spacing.xl, paddingBottom: 14, paddingTop: 4 },
  searchBox: {
    flex: 1,
    height: 44,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.cardAlt,
    justifyContent: "center",
    paddingHorizontal: 12,
  },
  searchInput: { color: colors.textPrimary, fontSize: 13 },
  filterList: { flexGrow: 0 },
  filterRow: { gap: 8, paddingHorizontal: spacing.xl, paddingBottom: 18 },
  grid: { paddingHorizontal: spacing.xl, paddingBottom: 40, gap: 14 },
  gridRow: { gap: 14 },
});

export default ShowroomScreen;
