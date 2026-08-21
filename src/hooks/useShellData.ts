import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useNotificationSocket } from "@/hooks/useNotificationSocket";
import { notificationService } from "@/services/notificationService";

// Shared shell-level state: current user + live notification feed + unread count,
// consumed by Header/NotificationPanel/TabBar badges. Centralized here so the socket
// connection is opened once per app session rather than per-screen.
export function useShellData() {
  const { user } = useAuth();
  const staffId = user?.id;
  const [unreadCount, setUnreadCount] = useState(0);

  const { notifications, markAsRead: markAsReadLocal } = useNotificationSocket(staffId, staffId, !!staffId);

  const refreshUnreadCount = useCallback(async () => {
    if (!staffId) return;
    const count = await notificationService.getUnreadCount();
    setUnreadCount(count);
  }, [staffId]);

  useEffect(() => {
    refreshUnreadCount();
  }, [refreshUnreadCount]);

  useEffect(() => {
    // New realtime notification arrived — re-sync the authoritative server count.
    if (notifications.length > 0 && !notifications[0].isRead) {
      refreshUnreadCount();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [notifications.length]);

  const markAsRead = useCallback(
    async (id: string | number) => {
      markAsReadLocal(id);
      await notificationService.markAsRead(id);
      refreshUnreadCount();
    },
    [markAsReadLocal, refreshUnreadCount],
  );

  return { user, notifications, unreadCount, markAsRead, refreshUnreadCount };
}

export default useShellData;
