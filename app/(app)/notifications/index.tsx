import { useCallback, useEffect, useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTranslation } from "@/hooks/useTranslation";
import { useInfinityLoad } from "@/hooks/useInfinityLoad";
import { useToast } from "@/hooks/useToast";
import { notificationService } from "@/services/notificationService";
import { DetailHeader } from "@/components/shell/DetailHeader";
import { NotificationRow } from "@/components/notifications/NotificationRow";
import { EmptyState } from "@/components/ui/EmptyState";
import { LoadingState } from "@/components/ui/LoadingState";
import { colors, spacing } from "@/theme/tokens";
import type { Notification } from "@/types/models";

const PAGE_SIZE = 20;

// Dedicated "new activity" screen: full notification history with infinite load,
// mark-read, mark-all-read — the bell panel's "View all" destination.
export default function NotificationsScreen() {
  const { t } = useTranslation();
  const { toastTopRight } = useToast();
  const [items, setItems] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);

  const fetchPage = useCallback(async (offset: number) => {
    return notificationService.getNotifications(PAGE_SIZE, offset);
  }, []);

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
    if (loadingMore || !hasMore) return;
    setLoadingMore(true);
    const list = await fetchPage(items.length);
    setItems((prev) => [...prev, ...list]);
    setHasMore(list.length === PAGE_SIZE);
    setLoadingMore(false);
  }, [fetchPage, items.length, loadingMore, hasMore]);

  const { onEndReached, onEndReachedThreshold } = useInfinityLoad({ enabled: hasMore, onReachEnd: loadMore });

  const markRead = async (id: string | number) => {
    setItems((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
    await notificationService.markAsRead(id);
  };

  const markAllRead = async () => {
    setItems((prev) => prev.map((n) => ({ ...n, isRead: true })));
    await notificationService.markAllAsRead();
    toastTopRight("success", t("notifications.markAllRead"));
  };

  const unreadCount = items.filter((n) => !n.isRead).length;

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <DetailHeader
        kicker={t("notifications.unread", { count: unreadCount })}
        title={t("notifications.title")}
        right={
          <Pressable onPress={markAllRead} hitSlop={8}>
            <Text style={styles.markAll}>{t("notifications.markAllRead")}</Text>
          </Pressable>
        }
      />

      {loading ? (
        <LoadingState />
      ) : items.length === 0 ? (
        <View style={{ padding: spacing.xl }}>
          <EmptyState message={t("notifications.empty")} />
        </View>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(n) => String(n.id)}
          contentContainerStyle={styles.list}
          onEndReached={onEndReached}
          onEndReachedThreshold={onEndReachedThreshold}
          renderItem={({ item }) => <NotificationRow notification={item} onPress={() => markRead(item.id)} />}
          ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surface },
  list: { padding: spacing.xl, backgroundColor: colors.bg, flexGrow: 1 },
  markAll: { color: colors.accent, fontSize: 12, fontWeight: "600" },
});
