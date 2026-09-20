import { StyleSheet, Text, View } from "react-native";
import { colors, fontFamily } from "@/theme/tokens";

// Real OrderStatus enum: PENDING, PAYMENT_CONFIRMED, PROCESSING, BEING_DELIVERED, DELIVERED,
// COMPLETED, CANCELED. PaymentStatus: PAID, PENDING, REFUNDED, REFUNDING, FAILED.
const TONE_MAP: Record<string, string> = {
  COMPLETED: colors.success,
  DELIVERED: colors.success,
  PAID: colors.success,
  PAYMENT_CONFIRMED: colors.accent,
  PROCESSING: colors.accent,
  BEING_DELIVERED: colors.accent,
  CANCELED: colors.danger,
  FAILED: colors.danger,
  REFUNDING: colors.warning,
  REFUNDED: colors.warning,
  PENDING: colors.textSecondary,
  PUBLISHED: colors.success,
};

export interface StatusChipProps {
  status: string;
  label?: string;
}

export function StatusChip({ status, label }: StatusChipProps) {
  const tone = TONE_MAP[status] || colors.textSecondary;
  return (
    <View style={[styles.chip, { borderColor: tone, backgroundColor: `${tone}1A` }]}>
      <Text style={[styles.text, { color: tone }]}>{label || status}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    alignSelf: "flex-start",
  },
  text: { fontFamily: fontFamily.mono, fontSize: 10, letterSpacing: 0.4, fontWeight: "600" },
});

export default StatusChip;
