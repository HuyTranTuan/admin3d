import { useCallback, useEffect, useRef, useState } from "react";
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useLocalSearchParams } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "@/hooks/useAuth";
import { useTranslation } from "@/hooks/useTranslation";
import { useChatSocket } from "@/hooks/useChatSocket";
import { chatService } from "@/services/chatService";
import { DetailHeader } from "@/components/shell/DetailHeader";
import { MessageBubble } from "@/components/chat/MessageBubble";
import { LoadingState } from "@/components/ui/LoadingState";
import { colors, fontFamily, radius, spacing } from "@/theme/tokens";
import { initialsFrom } from "@/utils/format";
import type { ChatMessage } from "@/types/models";

// Dedicated "new activity" screen: full message thread + composer, live via /chat socket.
export default function ChatThreadScreen() {
  const params = useLocalSearchParams<{ roomId: string; internal?: string; name?: string }>();
  const roomId = String(params.roomId);
  const isInternal = params.internal === "1";
  const contactName = String(params.name || "");

  const { t } = useTranslation();
  const { user } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const listRef = useRef<FlatList<ChatMessage>>(null);

  const load = useCallback(async () => {
    try {
      const data: any = isInternal ? await chatService.getInternalMessages(roomId) : await chatService.getMessages(roomId);
      setMessages(Array.isArray(data) ? data : data?.data || []);
      if (isInternal) chatService.markInternalAsRead(roomId).catch(() => {});
      else chatService.markAsRead(roomId).catch(() => {});
    } catch {
      // handled by api.ts toast
    }
  }, [roomId, isInternal]);

  useEffect(() => {
    setLoading(true);
    load().finally(() => setLoading(false));
  }, [load]);

  useChatSocket({
    roomId,
    isInternal,
    enabled: true,
    onMessage: (msg: ChatMessage) => {
      const belongsHere = isInternal ? String(msg.roomId) === roomId : String(msg.chatRoomId) === roomId;
      if (!belongsHere) return;
      setMessages((prev) => (prev.some((m) => String(m.id) === String(msg.id)) ? prev : [...prev, msg]));
    },
  });

  const send = async () => {
    const text = draft.trim();
    if (!text || sending) return;
    setDraft("");
    setSending(true);
    try {
      const payload = { content: text };
      const saved = isInternal
        ? await chatService.sendInternalMessage(roomId, payload)
        : await chatService.sendMessage(roomId, payload);
      if (saved) setMessages((prev) => [...prev, saved]);
    } catch {
      // api.ts already toasts
    } finally {
      setSending(false);
    }
  };

  const isMine = (msg: ChatMessage) => {
    if (isInternal) return String(msg.senderId) === String(user?.id);
    return String(msg.adminId) === String(user?.id);
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <DetailHeader
        kicker=""
        title={contactName || t("nav.chat")}
        right={
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initialsFrom(contactName)}</Text>
          </View>
        }
      />

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        {loading ? (
          <LoadingState />
        ) : (
          <FlatList
            ref={listRef}
            data={messages}
            keyExtractor={(m) => String(m.id)}
            contentContainerStyle={styles.messages}
            onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: false })}
            renderItem={({ item }) => (
              <MessageBubble mine={isMine(item)} text={item.content} time={item.createdAt} />
            )}
            ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
          />
        )}

        <View style={styles.composer}>
          <TextInput
            value={draft}
            onChangeText={setDraft}
            placeholder={t("chat.messagePlaceholder")}
            placeholderTextColor={colors.textFaint}
            style={styles.input}
            multiline
          />
          <Pressable onPress={send} disabled={!draft.trim() || sending} style={styles.sendButton}>
            <View style={styles.sendIcon} />
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surface },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.chip,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: { fontFamily: fontFamily.monoBold, fontSize: 12, color: colors.textSecondary },
  messages: { padding: 18, paddingBottom: 12, backgroundColor: colors.bg, flexGrow: 1 },
  composer: {
    padding: 18,
    paddingTop: 12,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.borderSoft,
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 10,
  },
  input: {
    flex: 1,
    minHeight: 44,
    maxHeight: 120,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.cardAlt,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: colors.textPrimary,
    fontSize: 13,
  },
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: radius.lg,
    backgroundColor: colors.accent,
    alignItems: "center",
    justifyContent: "center",
  },
  sendIcon: {
    width: 0,
    height: 0,
    borderTopWidth: 6,
    borderBottomWidth: 6,
    borderLeftWidth: 10,
    borderTopColor: "transparent",
    borderBottomColor: "transparent",
    borderLeftColor: colors.accentOn,
    marginLeft: 3,
  },
});
