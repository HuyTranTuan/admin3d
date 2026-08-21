import { DEL, GET, PATCH } from "@/api/api";
import type { Notification } from "@/types/models";

// Port of admin/src/services/notificationService.js.
export const notificationService = {
  getNotifications: async (limit = 20, offset = 0): Promise<Notification[]> => {
    try {
      const res: any = await GET("/notifications", { params: { limit, offset }, hideToast: true });
      return Array.isArray(res) ? res : res?.data || [];
    } catch (error) {
      console.warn("Failed to fetch notifications:", error);
      return [];
    }
  },

  getNotificationById: async (id: string | number): Promise<Notification | null> => {
    try {
      return await GET(`/notifications/${id}`, { hideToast: true });
    } catch (error) {
      console.warn("Failed to fetch notification:", error);
      return null;
    }
  },

  markAsRead: async (id: string | number) => {
    try {
      return await PATCH(`/notifications/${id}/read`, undefined, { hideToast: true });
    } catch (error) {
      console.warn("Failed to mark notification as read:", error);
      return null;
    }
  },

  markAllAsRead: async () => {
    try {
      return await PATCH("/notifications/read-all", undefined, { hideToast: true });
    } catch (error) {
      console.warn("Failed to mark all notifications as read:", error);
      return null;
    }
  },

  deleteNotification: async (id: string | number): Promise<boolean> => {
    try {
      await DEL(`/notifications/${id}`, { hideToast: true });
      return true;
    } catch (error) {
      console.warn("Failed to delete notification:", error);
      return false;
    }
  },

  getUnreadCount: async (): Promise<number> => {
    try {
      const res: any = await GET("/notifications/unread-count", { hideToast: true });
      return res?.count ?? res ?? 0;
    } catch (error) {
      console.warn("Failed to fetch unread count:", error);
      return 0;
    }
  },
};

export default notificationService;
