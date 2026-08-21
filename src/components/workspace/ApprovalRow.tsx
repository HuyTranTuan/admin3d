import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, fontFamily, radius } from "@/theme/tokens";

export interface ApprovalRowProps {
  kind: "ORDER" | "ARTICLE";
  typeShort: string;
  title: string;
  meta: string;
  onPress: () => void;
}

export function ApprovalRow({ kind, typeShort, title, meta, onPress }: ApprovalRowProps) {
  const isOrder = kind === "ORDER";
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}>
      <View style={[styles.badge, isOrder ? styles.badgeOrder : styles.badgeArticle]}>
        <Text style={[styles.badgeText, isOrder ? { color: colors.accent } : { color: colors.textSecondary }]}>
          {typeShort}
        </Text>
      </View>
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>
        <Text style={styles.meta} numberOfLines={1}>
          {meta}
        </Text>
      </View>
      <View style={styles.chevron} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    padding: 14,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    flexDirection: "row",
    alignItems: "center",
    gap: 13,
    minHeight: 64,
  },
  rowPressed: { backgroundColor: colors.cardHover },
  badge: {
    width: 44,
    height: 44,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  badgeOrder: { backgroundColor: colors.accentSoft, borderWidth: 1, borderColor: colors.accentBorder },
  badgeArticle: { backgroundColor: colors.chip, borderWidth: 1, borderColor: colors.border },
  badgeText: { fontFamily: fontFamily.mono, fontSize: 10, fontWeight: "700" },
  title: { color: colors.textPrimary, fontSize: 14, fontWeight: "600", marginBottom: 5 },
  meta: { fontFamily: fontFamily.mono, fontSize: 11, color: colors.textMuted },
  chevron: {
    width: 8,
    height: 8,
    borderRightWidth: 1.6,
    borderTopWidth: 1.6,
    borderColor: colors.textMuted,
    transform: [{ rotate: "45deg" }],
  },
});

export default ApprovalRow;
