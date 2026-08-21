import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, fontFamily, radius } from "@/theme/tokens";

export interface ChatRowProps {
  initials: string;
  name: string;
  role: string;
  lastMessage: string;
  time: string;
  unreadCount: number;
  online: boolean;
  onPress: () => void;
}

const ROLE_TONE: Record<string, string> = {
  STAFF: colors.textSecondary,
  ADMIN: colors.accent,
  CUSTOMER: colors.warning,
};

export function ChatRow({ initials, name, role, lastMessage, time, unreadCount, online, onPress }: ChatRowProps) {
  const tone = ROLE_TONE[role] || colors.textSecondary;
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}>
      <View style={styles.avatarWrap}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initials}</Text>
        </View>
        <View style={[styles.presence, { backgroundColor: online ? colors.success : "#4D4D55" }]} />
      </View>
      <View style={{ flex: 1, minWidth: 0 }}>
        <View style={styles.topLine}>
          <Text style={styles.name} numberOfLines={1}>
            {name}
          </Text>
          <Text style={styles.time}>{time}</Text>
        </View>
        <View style={styles.bottomLine}>
          <View style={[styles.roleChip, { borderColor: tone, backgroundColor: `${tone}1A` }]}>
            <Text style={[styles.roleText, { color: tone }]}>{role}</Text>
          </View>
          <Text style={styles.last} numberOfLines={1}>
            {lastMessage}
          </Text>
        </View>
      </View>
      {unreadCount > 0 && (
        <View style={styles.unread}>
          <Text style={styles.unreadText}>{unreadCount}</Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { padding: 12, borderRadius: radius.lg, flexDirection: "row", alignItems: "center", gap: 13, minHeight: 68 },
  rowPressed: { backgroundColor: colors.cardAlt },
  avatarWrap: { position: "relative" },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.chip,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: { fontFamily: fontFamily.monoBold, fontSize: 13, color: colors.textSecondary },
  presence: {
    position: "absolute",
    right: -2,
    bottom: -2,
    width: 11,
    height: 11,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: colors.surface,
  },
  topLine: { flexDirection: "row", alignItems: "baseline", justifyContent: "space-between", gap: 8, marginBottom: 5 },
  name: { color: colors.textPrimary, fontSize: 14, fontWeight: "600", flexShrink: 1 },
  time: { fontFamily: fontFamily.mono, fontSize: 10, color: colors.textMuted, flexShrink: 0 },
  bottomLine: { flexDirection: "row", alignItems: "center", gap: 7 },
  roleChip: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, borderWidth: 1 },
  roleText: { fontFamily: fontFamily.mono, fontSize: 9.5, fontWeight: "700" },
  last: { color: colors.textSecondary, fontSize: 12, flexShrink: 1 },
  unread: {
    minWidth: 22,
    height: 22,
    paddingHorizontal: 6,
    borderRadius: 11,
    backgroundColor: colors.accent,
    alignItems: "center",
    justifyContent: "center",
  },
  unreadText: { fontFamily: fontFamily.monoBold, fontSize: 11, color: colors.accentOn },
});

export default ChatRow;
