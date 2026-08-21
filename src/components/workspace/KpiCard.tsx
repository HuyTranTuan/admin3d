import { StyleSheet, Text, View } from "react-native";
import { colors, fontFamily, radius, spacing } from "@/theme/tokens";

export interface KpiCardProps {
  label: string;
  value: string;
  sub?: string;
  tone?: "default" | "success";
  danger?: boolean;
}

export function KpiCard({ label, value, sub, tone = "default", danger }: KpiCardProps) {
  return (
    <View style={[styles.card, danger && styles.cardDanger]}>
      <Text style={[styles.label, danger && styles.labelDanger]}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
      {!!sub && (
        <Text style={[styles.sub, danger && styles.subDanger, tone === "success" && styles.subSuccess]}>{sub}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 172,
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  cardDanger: { borderColor: colors.dangerCardBorder, backgroundColor: colors.dangerCard },
  label: {
    fontFamily: fontFamily.mono,
    fontSize: 10,
    letterSpacing: 1,
    color: colors.textSecondary,
    textTransform: "uppercase",
  },
  labelDanger: { color: colors.danger },
  value: {
    fontFamily: fontFamily.monoBold,
    fontSize: 22,
    color: colors.textPrimary,
    marginTop: 12,
    marginBottom: 8,
  },
  sub: { fontSize: 11, color: colors.textMuted },
  subDanger: { color: "#C58A8A" },
  subSuccess: { color: colors.success },
});

export default KpiCard;
