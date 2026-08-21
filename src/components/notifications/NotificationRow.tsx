import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, radius } from "@/theme/tokens";
import { formatRelative } from "@/utils/format";
import type { Notification } from "@/types/models";

export interface NotificationRowProps {
  notification: Notification;
  onPress: () => void;
}

const TONES: Record<string, string> = {
  ORDER_CREATED: colors.accent,
  ORDER_APPROVED: colors.success,
  ARTICLE_CREATED: colors.accent,
  ARTICLE_APPROVED: colors.success,
  CHAT_MESSAGE: colors.warning,
  INTERNAL_MESSAGE: colors.warning,
};

export function NotificationRow({ notification, onPress }: NotificationRowProps) {
  const tone = TONES[notification.type] || colors.accent;
  const unread = !notification.isRead;
  return (
    <Pressable onPress={onPress} style={[styles.row, unread && styles.rowUnread]}>
      <View style={[styles.dot, { backgroundColor: tone }]} />
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text style={styles.title} numberOfLines={2}>
          {notification.title}
        </Text>
        <Text style={styles.message} numberOfLines={2}>
          {notification.message || notification.description}
        </Text>
        <Text style={styles.time}>{formatRelative(notification.createdAt)}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    gap: 12,
    padding: 14,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  rowUnread: { borderColor: colors.accentBorder },
  dot: { width: 8, height: 8, borderRadius: 4, marginTop: 6 },
  title: { color: colors.textPrimary, fontSize: 13.5, fontWeight: "600", marginBottom: 4 },
  message: { color: colors.textSecondary, fontSize: 12.5, marginBottom: 6, lineHeight: 18 },
  time: { color: colors.textFaint, fontSize: 10.5 },
});

export default NotificationRow;
