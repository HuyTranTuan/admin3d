import { useEffect, useRef, useState } from "react";
import { io, type Socket } from "socket.io-client";
import { ENV } from "@/config/env";
import { useAuthStore } from "@/store/authStore";
import type { ChatMessage } from "@/types/models";

export interface UseChatSocketOptions {
  roomId?: string | number;
  isInternal?: boolean;
  onMessage?: (msg: ChatMessage) => void;
  onTyping?: (payload: { senderType: string }) => void;
  enabled?: boolean;
}

// Companion to useNotificationSocket, scoped to the /chat namespace's per-room contract
// (see plan: room:join/room:leave/chat:typing, new_message/new_internal_message events).
export const useChatSocket = ({ roomId, isInternal, onMessage, onTyping, enabled = true }: UseChatSocketOptions) => {
  const [connected, setConnected] = useState(false);
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    if (!enabled) return undefined;

    const socket = io(`${ENV.SOCKET_URL}/chat`, {
      transports: ["websocket"],
      reconnection: true,
      auth: (cb) => {
        const token = useAuthStore.getState().accessToken;
        cb({ token: token ? (token.startsWith("Bearer ") ? token : `Bearer ${token}`) : undefined });
      },
    });

    socketRef.current = socket;
    socket.on("connect", () => setConnected(true));
    socket.on("disconnect", () => setConnected(false));

    socket.on("new_message", (msg: ChatMessage) => !isInternal && onMessage?.(msg));
    socket.on("new_internal_message", (msg: ChatMessage) => isInternal && onMessage?.(msg));
    socket.on("chat:typing", (payload: { senderType: string }) => onTyping?.(payload));

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, isInternal]);

  useEffect(() => {
    if (!enabled || !roomId || !socketRef.current) return undefined;
    const wireId = isInternal ? `internal:${roomId}` : String(roomId);
    socketRef.current.emit("room:join", { chatRoomId: wireId });
    return () => {
      socketRef.current?.emit("room:leave", { chatRoomId: wireId });
    };
  }, [enabled, roomId, isInternal, connected]);

  const emitTyping = () => {
    if (!roomId || !socketRef.current) return;
    const wireId = isInternal ? `internal:${roomId}` : String(roomId);
    socketRef.current.emit("chat:typing", { chatRoomId: wireId, senderType: "STAFF" });
  };

  return { connected, emitTyping };
};

export default useChatSocket;
