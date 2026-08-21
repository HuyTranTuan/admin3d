import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, fontFamily, radius, spacing } from "@/theme/tokens";

export interface TaskRowProps {
  orderNumber: string;
  status: string;
  meta: string;
  actionLabel?: string | null;
  onPress: () => void;
  onAdvance?: () => void;
}

const STATUS_TONE: Record<string, string> = {
  COMPLETED: colors.success,
  DELIVERED: colors.success,
  PROCESSING: colors.accent,
  PAYMENT_CONFIRMED: colors.accent,
  BEING_DELIVERED: colors.accent,
  CANCELED: colors.danger,
  PENDING: colors.textSecondary,
};

export function TaskRow({ orderNumber, status, meta, actionLabel, onPress, onAdvance }: TaskRowProps) {
  const tone = STATUS_TONE[status] || colors.textSecondary;
  return (
    <Pressable onPress={onPress} style={styles.row}>
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text style={styles.title} numberOfLines={1}>
          {orderNumber}
        </Text>
        <View style={styles.metaRow}>
          <View style={[styles.chip, { borderColor: tone, backgroundColor: `${tone}1A` }]}>
            <Text style={[styles.chipText, { color: tone }]}>{status}</Text>
          </View>
          <Text style={styles.meta} numberOfLines={1}>
            {meta}
          </Text>
        </View>
      </View>
      {!!onAdvance && (
        <Pressable onPress={onAdvance} style={[styles.actionBtn, { borderColor: tone, backgroundColor: `${tone}14` }]}>
          <Text style={[styles.actionText, { color: tone }]}>{actionLabel}</Text>
        </Pressable>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    padding: 12,
    paddingHorizontal: 14,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  title: { color: colors.textPrimary, fontSize: 14, fontWeight: "600", marginBottom: 6 },
  metaRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  chip: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, borderWidth: 1 },
  chipText: { fontFamily: fontFamily.mono, fontSize: 9.5, fontWeight: "700" },
  meta: { fontFamily: fontFamily.mono, fontSize: 11, color: colors.textMuted, flexShrink: 1 },
  actionBtn: {
    minWidth: 78,
    height: 44,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  actionText: { fontSize: 12.5, fontWeight: "700" },
});

export default TaskRow;
