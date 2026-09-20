import { useCallback, useEffect, useState } from "react";
import { RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { useAuth } from "@/hooks/useAuth";
import { useRBAC } from "@/hooks/useRBAC";
import { useTranslation } from "@/hooks/useTranslation";
import { useToast } from "@/hooks/useToast";
import { dashboardService } from "@/services/dashboardService";
import { orderService } from "@/services/orderService";
import { articleService } from "@/services/articleService";
import { KpiCard } from "@/components/workspace/KpiCard";
import { ApprovalRow } from "@/components/workspace/ApprovalRow";
import { TaskRow } from "@/components/workspace/TaskRow";
import { EmptyState } from "@/components/ui/EmptyState";
import { LoadingState } from "@/components/ui/LoadingState";
import { colors, fontFamily, spacing } from "@/theme/tokens";
import { articleTitle, formatCurrency, formatRelative } from "@/utils/format";
import type { Article, Order, OrderStatus } from "@/types/models";
import type { DashboardData } from "@/services/dashboardService";

// The OrderStatus enum's forward-only lifecycle — "advance" cycles a task to its next step.
const STATUS_FLOW: OrderStatus[] = ["PENDING", "PAYMENT_CONFIRMED", "PROCESSING", "BEING_DELIVERED", "DELIVERED", "COMPLETED"];
const nextStatus = (status: OrderStatus): OrderStatus | null => {
  const idx = STATUS_FLOW.indexOf(status);
  if (idx === -1 || idx === STATUS_FLOW.length - 1) return null;
  return STATUS_FLOW[idx + 1];
};

export function WorkspaceScreen() {
  const { t, lang } = useTranslation();
  const { user } = useAuth();
  const { isAdmin, canOrder, canArticle } = useRBAC();
  const { toastTopRight } = useToast();

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [pendingOrders, setPendingOrders] = useState<Order[]>([]);
  const [pendingArticles, setPendingArticles] = useState<Article[]>([]);
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);

  const canSeeApprovals = isAdmin || canOrder("APPROVED") || canArticle("APPROVED");

  const load = useCallback(async () => {
    const dashboardPromise = isAdmin ? dashboardService.getAdminDashboard() : dashboardService.getStaffDashboard();
    const scopedAdminId = !isAdmin && user?.id ? user.id : undefined;

    const [dash, pendingRes, recentRes, articlesRes] = await Promise.all([
      dashboardPromise,
      canSeeApprovals
        ? orderService.listOrders({ status: "PENDING", limit: 5, adminId: scopedAdminId })
        : Promise.resolve<Order[] | null>(null),
      orderService.listOrders({ limit: 6, adminId: scopedAdminId }),
      canSeeApprovals && canArticle("APPROVED")
        // GET /articles has no server-side pending filter — fetch a broad page and
        // filter client-side on publishedAt below (same pattern as InventoryScreen).
        ? articleService.listArticles({ limit: 30 }).catch(() => null)
        : Promise.resolve<Article[] | null>(null),
    ]);

    setDashboard(dash);
    setPendingOrders(Array.isArray(pendingRes) ? pendingRes : (pendingRes as any)?.data || []);
    setRecentOrders(Array.isArray(recentRes) ? recentRes : (recentRes as any)?.data || []);
    const allArticles: Article[] = Array.isArray(articlesRes) ? articlesRes : (articlesRes as any)?.data || [];
    setPendingArticles(allArticles.filter((a) => !a.publishedAt).slice(0, 5));
  }, [isAdmin, user?.id, canSeeApprovals, canArticle]);

  useEffect(() => {
    setLoading(true);
    load().finally(() => setLoading(false));
  }, [load]);

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const approveOrder = async (orderNumber: string) => {
    try {
      await orderService.approveOrder(orderNumber);
      toastTopRight("success", t("orderDetail.approveSuccess"));
      load();
    } catch {
      // api.ts already toasts
    }
  };

  const advanceTask = async (order: Order) => {
    const next = nextStatus(order.status);
    if (!next) return;
    try {
      await orderService.updateOrderStatus(order.orderNumber, next);
      toastTopRight("success", t("orderDetail.advanceSuccess"));
      load();
    } catch {
      // api.ts already toasts
    }
  };

  if (loading) return <LoadingState />;

  const widgets = dashboard?.widgets || {};
  const doneCount = recentOrders.filter((o) => o.status === "COMPLETED" || o.status === "DELIVERED").length;

  return (
    <ScrollView
      style={{ flex: 1 }}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.accent} />}
    >
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.kpiRow}>
        {isAdmin && (
          <KpiCard
            label={t("workspace.revenueToday")}
            value={formatCurrency(widgets.todayRevenue ?? widgets.totalRevenue ?? 0)}
            tone="success"
          />
        )}
        <KpiCard label={t("workspace.pendingOrders")} value={String(pendingOrders.length)} />
        <KpiCard
          label={t("workspace.activeChats")}
          value={String(widgets.activeChats ?? widgets.totalChatRooms ?? "—")}
        />
      </ScrollView>

      {canSeeApprovals && (
        <>
          <SectionHeader
            title={t("workspace.approvalQueue")}
            meta={t("workspace.pendingCount", { count: pendingOrders.length + pendingArticles.length })}
          />
          <View style={styles.section}>
            {pendingOrders.length === 0 && pendingArticles.length === 0 ? (
              <EmptyState message={t("workspace.noApprovals")} />
            ) : (
              <>
                {pendingOrders.map((order) => (
                  <ApprovalRow
                    key={`order-${order.id}`}
                    kind="ORDER"
                    typeShort="ORD"
                    title={`${t("workspace.orderType")} ${order.orderNumber} — ${formatCurrency(order.totalAmount)}`}
                    meta={`${formatRelative(order.createdAt)} AGO`}
                    onPress={() => router.push(`/(app)/orders/${order.orderNumber}`)}
                  />
                ))}
                {pendingArticles.map((article) => (
                  <ApprovalRow
                    key={`article-${article.id}`}
                    kind="ARTICLE"
                    typeShort="ART"
                    title={articleTitle(article.translations, lang, article.slug)}
                    meta={formatRelative(article.createdAt)}
                    onPress={() => router.push(`/(app)/article/${article.slug}`)}
                  />
                ))}
              </>
            )}
          </View>
        </>
      )}

      <SectionHeader
        title={t("workspace.taskHub")}
        meta={t("workspace.doneCount", { done: doneCount, total: recentOrders.length })}
      />
      <View style={[styles.section, { paddingBottom: 0 }]}>
        {recentOrders.length === 0 ? (
          <EmptyState message={t("workspace.noTasks")} />
        ) : (
          recentOrders.map((order) => (
            <TaskRow
              key={order.id}
              orderNumber={order.orderNumber}
              status={order.status}
              meta={formatCurrency(order.totalAmount)}
              actionLabel={
                order.status === "PENDING" && canSeeApprovals
                  ? t("workspace.approve")
                  : nextStatus(order.status)
                    ? "→"
                    : null
              }
              onPress={() => router.push(`/(app)/orders/${order.orderNumber}`)}
              onAdvance={
                order.status === "PENDING" && canSeeApprovals
                  ? () => approveOrder(order.orderNumber)
                  : nextStatus(order.status)
                    ? () => advanceTask(order)
                    : undefined
              }
            />
          ))
        )}
      </View>
    </ScrollView>
  );
}

function SectionHeader({ title, meta }: { title: string; meta: string }) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <Text style={styles.sectionMeta}>{meta}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { paddingVertical: spacing.lg, paddingBottom: 40, gap: 4 },
  kpiRow: { gap: spacing.md, paddingHorizontal: spacing.xl, paddingBottom: spacing.lg },
  sectionHeader: {
    paddingHorizontal: spacing.xl,
    paddingBottom: 8,
    marginTop: spacing.sm,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  sectionTitle: { color: colors.textPrimary, fontSize: 15, fontWeight: "600" },
  sectionMeta: { fontFamily: fontFamily.mono, fontSize: 11, color: colors.textMuted },
  section: { paddingHorizontal: spacing.xl, paddingVertical: 10, gap: 10, paddingBottom: 24 },
});

export default WorkspaceScreen;
