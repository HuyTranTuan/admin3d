import { router } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useTranslation } from "@/hooks/useTranslation";
import { colors } from "@/theme/tokens";
import { DropdownPanel } from "@/components/shell/DropdownPanel";
import type { Notification } from "@/types/models";

export interface NotificationPanelProps {
  visible: boolean;
  onClose: () => void;
  notifications: Notification[];
  unreadCount: number;
  onMarkRead: (id: string | number) => void;
}

const TONES: Record<string, string> = {
  ORDER_CREATED: colors.accent,
  ORDER_APPROVED: colors.success,
  ARTICLE_CREATED: colors.accent,
  ARTICLE_APPROVED: colors.success,
  CHAT_MESSAGE: colors.warning,
  INTERNAL_MESSAGE: colors.warning,
};

export function NotificationPanel({ visible, onClose, notifications, unreadCount, onMarkRead }: NotificationPanelProps) {
  const { t } = useTranslation();
  const items = notifications.slice(0, 6);

  return (
    <DropdownPanel
      visible={visible}
      onClose={onClose}
      title={t("notifications.title")}
      meta={t("notifications.unread", { count: unreadCount })}
    >
      {items.length === 0 ? (
        <Text style={styles.empty}>{t("notifications.empty")}</Text>
      ) : (
        items.map((n) => (
          <Pressable
            key={n.id}
            onPress={() => {
              onMarkRead(n.id);
              onClose();
              router.push("/(app)/notifications");
            }}
            style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
          >
            <View style={[styles.dot, { backgroundColor: TONES[n.type] || colors.accent }]} />
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text style={styles.rowTitle} numberOfLines={1}>
                {n.title}
              </Text>
              <Text style={styles.rowSub} numberOfLines={1}>
                {n.description || n.message}
              </Text>
            </View>
          </Pressable>
        ))
      )}
      <Pressable
        onPress={() => {
          onClose();
          router.push("/(app)/notifications");
        }}
        style={styles.viewAll}
      >
        <Text style={styles.viewAllText}>{t("common.viewAll")}</Text>
      </Pressable>
    </DropdownPanel>
  );
}

const styles = StyleSheet.create({
  empty: { color: colors.textMuted, fontSize: 13, textAlign: "center", paddingVertical: 20 },
  row: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 11,
    paddingVertical: 11,
    paddingHorizontal: 10,
    borderRadius: 10,
  },
  rowPressed: { backgroundColor: colors.cardHover },
  dot: { width: 7, height: 7, borderRadius: 4, marginTop: 5 },
  rowTitle: { color: colors.textPrimary, fontSize: 12.5, fontWeight: "600", marginBottom: 2 },
  rowSub: { color: colors.textMuted, fontSize: 11.5 },
  viewAll: { paddingVertical: 12, alignItems: "center" },
  viewAllText: { color: colors.accent, fontSize: 12.5, fontWeight: "600" },
});

export default NotificationPanel;
