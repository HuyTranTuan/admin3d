import { useCallback, useEffect, useMemo, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTranslation } from "@/hooks/useTranslation";
import { useRBAC } from "@/hooks/useRBAC";
import { useToast } from "@/hooks/useToast";
import { productService } from "@/services/productService";
import { collectionService } from "@/services/collectionService";
import { discountService } from "@/services/discountService";
import { DetailHeader } from "@/components/shell/DetailHeader";
import { LoadingState } from "@/components/ui/LoadingState";
import { EmptyState } from "@/components/ui/EmptyState";
import { PickerModal } from "@/components/ui/PickerModal";
import { colors, fontFamily, radius, spacing } from "@/theme/tokens";
import { formatCurrency, formatNumber } from "@/utils/format";
import type { Collection, Discount, Product, ProductType } from "@/types/models";

export default function ProductDetailScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const { t } = useTranslation();
  const { isAdmin, canModel, canToy, canTool, canMaterial } = useRBAC();
  const { toastTopRight } = useToast();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [collections, setCollections] = useState<Collection[]>([]);
  const [discounts, setDiscounts] = useState<Discount[]>([]);
  const [picker, setPicker] = useState<"collection" | "discount" | null>(null);
  const [saving, setSaving] = useState(false);

  const canEdit = useMemo(() => {
    if (!product) return false;
    if (isAdmin) return true;
    const byType: Record<ProductType, boolean> = {
      MODEL: canModel("UPDATE"),
      TOY: canToy("UPDATE"),
      TOOL: canTool("UPDATE"),
      MATERIAL: canMaterial("UPDATE"),
      // No dedicated CUSTOM_TOY permission resource on the backend — admin-only.
      CUSTOM_TOY: false,
    };
    return byType[product.type] ?? false;
  }, [product, isAdmin, canModel, canToy, canTool, canMaterial]);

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

  useEffect(() => {
    if (!canEdit) return;
    collectionService.listAll().then(setCollections).catch(() => setCollections([]));
    discountService.listAll().then(setDiscounts).catch(() => setDiscounts([]));
  }, [canEdit]);

  const assignCollection = async (collectionId: string | null) => {
    if (!product) return;
    setSaving(true);
    try {
      const updated = await productService.updateProduct(product.id, { collectionId });
      setProduct({ ...product, ...updated });
      toastTopRight("success", t("product.assignSuccess"));
    } catch {
      // api.ts already toasts
    } finally {
      setSaving(false);
      setPicker(null);
    }
  };

  const assignDiscount = async (discountCampainId: string | null) => {
    if (!product) return;
    setSaving(true);
    try {
      const updated = await productService.updateProduct(product.id, { discountCampainId });
      setProduct({ ...product, ...updated });
      toastTopRight("success", t("product.assignSuccess"));
    } catch {
      // api.ts already toasts
    } finally {
      setSaving(false);
      setPicker(null);
    }
  };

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

          {canEdit && (
            <View style={styles.card}>
              <Text style={styles.cardLabel}>{t("product.catalogAssignment")}</Text>
              <Pressable
                onPress={() => setPicker("collection")}
                disabled={saving}
                style={({ pressed }) => [styles.assignRow, pressed && styles.assignRowPressed]}
              >
                <Text style={styles.rowLabel}>{t("product.collection")}</Text>
                <Text style={styles.rowValue}>{product.collection?.name || t("product.none")}</Text>
              </Pressable>
              <Pressable
                onPress={() => setPicker("discount")}
                disabled={saving}
                style={({ pressed }) => [styles.assignRow, pressed && styles.assignRowPressed]}
              >
                <Text style={styles.rowLabel}>{t("product.discount")}</Text>
                <Text style={styles.rowValue}>
                  {discounts.find((d) => String(d.id) === String(product.discountCampainId))?.name || t("product.none")}
                </Text>
              </Pressable>
              {saving && <ActivityIndicator color={colors.accent} style={{ marginTop: 4 }} />}
            </View>
          )}
        </ScrollView>
      )}

      <PickerModal
        visible={picker === "collection"}
        title={t("product.collection")}
        clearLabel={t("product.none")}
        selectedId={product?.collectionId != null ? String(product.collectionId) : null}
        options={collections.map((c) => ({ id: String(c.id), label: c.name }))}
        onSelect={assignCollection}
        onClose={() => setPicker(null)}
      />
      <PickerModal
        visible={picker === "discount"}
        title={t("product.discount")}
        clearLabel={t("product.none")}
        selectedId={product?.discountCampainId != null ? String(product.discountCampainId) : null}
        options={discounts.map((d) => ({ id: String(d.id), label: `${d.name} (${d.code})` }))}
        onSelect={assignDiscount}
        onClose={() => setPicker(null)}
      />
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
  assignRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 14,
    paddingVertical: 10,
    borderRadius: radius.md,
  },
  assignRowPressed: { backgroundColor: colors.cardHover },
});
