import { useCallback, useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";
import { ENV } from "@/config/env";
import { notificationService } from "@/services/notificationService";
import { useAuthStore } from "@/store/authStore";
import type { Notification } from "@/types/models";

type SocketStatus = "disconnected" | "connected" | "error";

// Port of admin/src/hooks/useNotificationSocket.js — same signature, event names, and
// normalized notification shape. Legacy mock setupNotificationListener dropped (vestigial
// in the web version — real events all come through the socket.io /notifications namespace).
export const useNotificationSocket = (staffId: string | number | undefined, userId: string | number | undefined, enabled = true) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [chatMessages, setChatMessages] = useState<any[]>([]);
  const [socketStatus, setSocketStatus] = useState<SocketStatus>("disconnected");
  const [isLoading, setIsLoading] = useState(true);
  const fetchedRef = useRef(false);

  const handleNewNotification = useCallback((message: Notification) => {
    setNotifications((prev) => {
      const exists = prev.some((n) => n.id === message.id);
      if (exists) return prev;
      return [message, ...prev].slice(0, 50);
    });
  }, []);

  const handleNewChatMessage = useCallback((message: any) => {
    setChatMessages((prev) => [...prev, message].slice(-100));
  }, []);

  // Fetch initial notifications from API
  useEffect(() => {
    if (!enabled || !staffId || !userId || fetchedRef.current) return;

    const fetchInitial = async () => {
      try {
        setIsLoading(true);
        const data = await notificationService.getNotifications(20, 0);
        if (Array.isArray(data)) setNotifications(data);
      } catch (error) {
        console.error("Failed to fetch initial notifications:", error);
      } finally {
        setIsLoading(false);
        fetchedRef.current = true;
      }
    };

    fetchInitial();
  }, [enabled, staffId, userId]);

  // Socket.io real-time notifications
  useEffect(() => {
    if (!enabled || !staffId) return undefined;

    const socket = io(`${ENV.SOCKET_URL}/notifications`, {
      transports: ["websocket"],
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 1000,
      auth: (cb) => {
        const token = useAuthStore.getState().accessToken;
        const formattedToken = token ? (token.startsWith("Bearer ") ? token : `Bearer ${token}`) : undefined;
        cb({ token: formattedToken });
      },
    });

    socket.on("connect", () => setSocketStatus("connected"));
    socket.on("disconnect", () => setSocketStatus("disconnected"));
    socket.on("connect_error", () => setSocketStatus("error"));

    const onNotificationReceived = (data: any) => {
      handleNewNotification({
        id: data.id || `notif-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        title: data.title || "New notification",
        message: data.message || "",
        description: data.message || "",
        type: data.type || "CHAT_MESSAGE",
        isRead: false,
        createdAt: data.createdAt || new Date().toISOString(),
        metadata: data.metadata || { chatRoomId: data.chatRoomId, customerId: data.customerId, orderId: data.orderId },
      });
    };

    socket.on("new_notification", onNotificationReceived);
    socket.on("chat_notification", onNotificationReceived);

    socket.on("new_order", (data: any) => {
      handleNewNotification({
        id: `order-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        title: "New order created",
        message: `New order #${data.orderId} created${data.total ? ` (₫${Number(data.total).toLocaleString("en-US")})` : ""}`,
        description: `New order #${data.orderId} created${data.total ? ` (₫${Number(data.total).toLocaleString("en-US")})` : ""}`,
        type: "ORDER_CREATED",
        isRead: false,
        createdAt: new Date().toISOString(),
        metadata: { orderId: data.orderId, customerId: data.customerId },
      });
    });

    socket.on("notifications_read", (data: any) => {
      if (data.chatRoomId) {
        setNotifications((prev) =>
          prev.map((n) =>
            n.metadata && String((n.metadata as any).chatRoomId) === String(data.chatRoomId) ? { ...n, isRead: true } : n,
          ),
        );
      }
    });

    return () => {
      socket.disconnect();
    };
  }, [enabled, staffId, handleNewNotification]);

  const markAsRead = useCallback((id: string | number) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
  }, []);

  return {
    notifications,
    chatMessages,
    socketStatus,
    isLoading,
    addNotification: handleNewNotification,
    addChatMessage: handleNewChatMessage,
    markAsRead,
  };
};

export default useNotificationSocket;
