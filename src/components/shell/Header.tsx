import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, fontFamily, radius, spacing } from "@/theme/tokens";

export interface HeaderProps {
  kicker: string;
  title: string;
  initials: string;
  unreadCount: number;
  onOpenNotifications: () => void;
  onOpenAccount: () => void;
}

// Design's 66px header: kicker/title on the left, bell (with unread badge) + avatar on the right.
export function Header({ kicker, title, initials, unreadCount, onOpenNotifications, onOpenAccount }: HeaderProps) {
  return (
    <View style={styles.container}>
      <View style={styles.titleBlock}>
        <Text style={styles.kicker} numberOfLines={1}>
          {kicker}
        </Text>
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>
      </View>
      <View style={styles.actions}>
        <Pressable onPress={onOpenNotifications} style={styles.iconButton} hitSlop={6}>
          <View style={styles.bellShape} />
          {unreadCount > 0 && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{unreadCount > 9 ? "9+" : unreadCount}</Text>
            </View>
          )}
        </Pressable>
        <Pressable onPress={onOpenAccount} style={styles.iconButton} hitSlop={6}>
          <Text style={styles.initials}>{initials}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 66,
    paddingHorizontal: spacing.xl,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSoft,
  },
  titleBlock: { flex: 1, minWidth: 0 },
  kicker: {
    fontFamily: fontFamily.mono,
    fontSize: 10,
    letterSpacing: 2,
    color: colors.textMuted,
    textTransform: "uppercase",
    marginBottom: 6,
  },
  title: { color: colors.textPrimary, fontSize: 20, fontWeight: "700" },
  actions: { flexDirection: "row", alignItems: "center", gap: 10, flexShrink: 0 },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    alignItems: "center",
    justifyContent: "center",
  },
  bellShape: {
    width: 15,
    height: 15,
    borderWidth: 1.6,
    borderColor: colors.textSecondary,
    borderRadius: 6,
    borderBottomLeftRadius: 3,
    borderBottomRightRadius: 3,
  },
  badge: {
    position: "absolute",
    top: 6,
    right: 6,
    minWidth: 17,
    height: 17,
    paddingHorizontal: 4,
    borderRadius: 9,
    backgroundColor: colors.danger,
    borderWidth: 2,
    borderColor: colors.card,
    alignItems: "center",
    justifyContent: "center",
  },
  badgeText: { fontFamily: fontFamily.monoBold, fontSize: 9, color: "#fff" },
  initials: { fontFamily: fontFamily.mono, fontSize: 13, color: colors.textSecondary },
});

export default Header;
