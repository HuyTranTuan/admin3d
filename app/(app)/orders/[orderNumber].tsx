import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTranslation } from "@/hooks/useTranslation";
import { useRBAC } from "@/hooks/useRBAC";
import { useToast } from "@/hooks/useToast";
import { orderService } from "@/services/orderService";
import { DetailHeader } from "@/components/shell/DetailHeader";
import { StatusChip } from "@/components/ui/StatusChip";
import { LoadingState } from "@/components/ui/LoadingState";
import { EmptyState } from "@/components/ui/EmptyState";
import { colors, fontFamily, radius, spacing } from "@/theme/tokens";
import { formatCurrency, formatDate } from "@/utils/format";
import type { Order } from "@/types/models";

// Dedicated "new activity" screen: full order detail with approve/reject actions,
// per PATCH /orders/:orderNumber/approve and POST /orders/:orderNumber/cancel.
export default function OrderDetailScreen() {
  const { orderNumber } = useLocalSearchParams<{ orderNumber: string }>();
  const { t } = useTranslation();
  const { isAdmin, canOrder } = useRBAC();
  const { toastTopRight } = useToast();

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [acting, setActing] = useState(false);

  const canApprove = isAdmin || canOrder("APPROVED");

  const load = useCallback(async () => {
    setError(false);
    try {
      const data = await orderService.getOrderByNumber(String(orderNumber));
      setOrder(data);
    } catch {
      setError(true);
    }
  }, [orderNumber]);

  useEffect(() => {
    setLoading(true);
    load().finally(() => setLoading(false));
  }, [load]);

  const approve = async () => {
    setActing(true);
    try {
      await orderService.approveOrder(String(orderNumber));
      toastTopRight("success", t("orderDetail.approveSuccess"));
      router.back();
    } catch {
      // api.ts already toasts
    } finally {
      setActing(false);
    }
  };

  const reject = () => {
    Alert.alert(t("orderDetail.reject"), t("orderDetail.rejectConfirm"), [
      { text: t("common.cancel"), style: "cancel" },
      {
        text: t("orderDetail.reject"),
        style: "destructive",
        onPress: async () => {
          setActing(true);
          try {
            await orderService.cancelOrder(String(orderNumber));
            toastTopRight("success", t("orderDetail.rejectSuccess"));
            router.back();
          } catch {
            // api.ts already toasts
          } finally {
            setActing(false);
          }
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <DetailHeader kicker={t("orderDetail.kicker")} title={String(orderNumber)} />

      {loading ? (
        <LoadingState />
      ) : error || !order ? (
        <View style={{ padding: spacing.xl }}>
          <EmptyState message={t("orderDetail.notFound")} />
        </View>
      ) : (
        <>
          <ScrollView contentContainerStyle={styles.content}>
            <View style={styles.thumb}>
              <Text style={styles.thumbLabel}>ORDER #{order.orderNumber}</Text>
              <View style={styles.statusRow}>
                <StatusChip status={order.status} />
                <StatusChip status={order.paymentStatus} label={order.paymentStatus} />
              </View>
            </View>

            <View style={styles.card}>
              <Row label={t("orderDetail.customer")} value={order.customer?.fullName || order.customer?.email || "—"} />
              <Row label={t("orderDetail.paymentMethod")} value={order.paymentMethod} />
              <Row label={t("orderDetail.shippingFee")} value={formatCurrency(order.shippingFee)} />
              <Row label={t("orderDetail.discount")} value={`-${formatCurrency(order.discountAmount)}`} />
              <Row label={t("orderDetail.total")} value={formatCurrency(order.totalAmount)} strong />
              <Row label={t("orderDetail.createdAt")} value={formatDate(order.createdAt)} />
            </View>

            <View style={styles.card}>
              <Text style={styles.cardLabel}>{t("orderDetail.shippingAddress")}</Text>
              <Text style={styles.bodyText}>{order.shippingAddress || "—"}</Text>
            </View>

            <View style={styles.card}>
              <Text style={styles.cardLabel}>{t("orderDetail.items")}</Text>
              {(order.items || []).map((item) => (
                <View key={item.id} style={styles.itemRow}>
                  <Text style={styles.itemName} numberOfLines={1}>
                    {item.product?.name || `#${item.productId}`}
                  </Text>
                  <Text style={styles.itemQty}>×{item.quantity}</Text>
                </View>
              ))}
            </View>

            {(order.discountOrders || []).length > 0 && (
              <View style={styles.card}>
                <Text style={styles.cardLabel}>{t("orderDetail.discount")}</Text>
                {(order.discountOrders || []).map((d) => (
                  <View key={d.id} style={styles.itemRow}>
                    <Text style={styles.itemName} numberOfLines={1}>
                      {d.discountName} ({d.discountCode})
                    </Text>
                    <Text style={styles.itemQty}>
                      {d.discountType === "PERCENT" ? `${d.discountValue}%` : formatCurrency(d.discountValue)}
                    </Text>
                  </View>
                ))}
              </View>
            )}

            <View style={styles.card}>
              <Text style={styles.cardLabel}>{t("orderDetail.note")}</Text>
              <Text style={styles.bodyText}>{order.note || t("orderDetail.noNote")}</Text>
            </View>
          </ScrollView>

          {canApprove && order.status === "PENDING" && (
            <View style={styles.actionBar}>
              <Pressable onPress={reject} disabled={acting} style={[styles.actionButton, styles.rejectButton]}>
                <Text style={styles.rejectButtonText}>{t("orderDetail.reject")}</Text>
              </Pressable>
              <Pressable
                onPress={approve}
                disabled={acting}
                style={[styles.actionButton, styles.approveButton, { flex: 1.4 }]}
              >
                {acting ? (
                  <ActivityIndicator color={colors.successOn} />
                ) : (
                  <Text style={styles.approveButtonText}>{t("orderDetail.approve")}</Text>
                )}
              </Pressable>
            </View>
          )}
        </>
      )}
    </SafeAreaView>
  );
}

function Row({ label, value, strong }: { label: string; value: string | undefined; strong?: boolean }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={[styles.rowValue, strong && styles.rowValueStrong]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surface },
  content: { padding: spacing.xl, gap: 14, backgroundColor: colors.bg, flexGrow: 1 },
  thumb: {
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: "#232327",
    padding: 16,
    gap: 12,
  },
  thumbLabel: { fontFamily: fontFamily.mono, fontSize: 11, color: colors.textSecondary },
  statusRow: { flexDirection: "row", gap: 8 },
  card: {
    padding: 15,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    gap: 10,
  },
  cardLabel: {
    fontFamily: fontFamily.mono,
    fontSize: 10,
    letterSpacing: 1.4,
    color: colors.textMuted,
    textTransform: "uppercase",
  },
  bodyText: { color: "#E4E4E7", fontSize: 13.5, lineHeight: 20 },
  row: { flexDirection: "row", alignItems: "baseline", justifyContent: "space-between", gap: 14 },
  rowLabel: { color: colors.textMuted, fontSize: 12 },
  rowValue: { fontFamily: fontFamily.mono, fontSize: 12, color: colors.textPrimary, textAlign: "right" },
  rowValueStrong: { fontSize: 14, fontWeight: "700" },
  itemRow: { flexDirection: "row", justifyContent: "space-between", gap: 10 },
  itemName: { flex: 1, color: colors.textPrimary, fontSize: 13 },
  itemQty: { fontFamily: fontFamily.mono, fontSize: 12, color: colors.textMuted },
  actionBar: {
    flexDirection: "row",
    gap: 10,
    padding: spacing.xl,
    paddingTop: 14,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.borderSoft,
  },
  actionButton: {
    flex: 1,
    height: 52,
    borderRadius: radius.lg,
    alignItems: "center",
    justifyContent: "center",
  },
  rejectButton: {
    borderWidth: 1,
    borderColor: colors.dangerBorder,
    backgroundColor: colors.dangerSoft,
  },
  rejectButtonText: { color: colors.danger, fontWeight: "700", fontSize: 15 },
  approveButton: {
    backgroundColor: colors.success,
  },
  approveButtonText: { color: colors.successOn, fontWeight: "700", fontSize: 15 },
});
