import { GET, PATCH, POST } from "@/api/api";
import type { ChatMessage, InternalChatRoom, InternalChatParticipant, SupportChatRoom } from "@/types/models";

// Port of admin/src/services/chatService.js — covers both customer-support rooms and
// internal staff/admin rooms; the Chat tab merges both lists client-side.
export const chatService = {
  // --- Customer support chat ---
  getRooms: (): Promise<SupportChatRoom[]> => GET(`/chat/rooms?t=${Date.now()}`),
  getMessages: (roomId: string | number): Promise<ChatMessage[]> => GET(`/chat/rooms/${roomId}/messages`),
  sendMessage: (roomId: string | number, data: { content: string }): Promise<ChatMessage> =>
    POST(`/chat/rooms/${roomId}/messages`, data),
  claimRoom: (roomId: string | number) => POST(`/chat/rooms/${roomId}/claim`, {}),
  markAsRead: (roomId: string | number) => PATCH(`/chat/rooms/${roomId}/read`, {}),

  // --- Internal chat (staff/admin to staff/admin) ---
  getInternalUsers: (): Promise<InternalChatParticipant[]> => GET(`/chat/internal-users?t=${Date.now()}`),
  getInternalRooms: (): Promise<InternalChatRoom[]> => GET(`/chat/internal-rooms?t=${Date.now()}`),
  getOrCreateInternalRoom: (participantId: string | number): Promise<InternalChatRoom> =>
    POST(`/chat/internal-rooms`, { participantId }),
  getInternalMessages: (roomId: string | number): Promise<ChatMessage[]> => GET(`/chat/internal-rooms/${roomId}/messages`),
  sendInternalMessage: (roomId: string | number, data: { content: string }): Promise<ChatMessage> =>
    POST(`/chat/internal-rooms/${roomId}/messages`, data),
  markInternalAsRead: (roomId: string | number) => PATCH(`/chat/internal-rooms/${roomId}/read`, {}),
};

export default chatService;
