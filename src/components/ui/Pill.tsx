import { Pressable, StyleSheet, Text } from "react-native";
import { colors, radius } from "@/theme/tokens";

export interface PillProps {
  label: string;
  active?: boolean;
  onPress?: () => void;
}

export function Pill({ label, active, onPress }: PillProps) {
  return (
    <Pressable onPress={onPress} style={[styles.pill, active ? styles.active : styles.inactive]}>
      <Text style={[styles.label, { color: active ? colors.accent : colors.textSecondary }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pill: {
    height: 38,
    paddingHorizontal: 15,
    borderRadius: radius.md,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  active: { borderColor: colors.accentBorder, backgroundColor: colors.accentSoft },
  inactive: { borderColor: colors.border, backgroundColor: colors.cardAlt },
  label: { fontSize: 12.5, fontWeight: "600" },
});

export default Pill;
