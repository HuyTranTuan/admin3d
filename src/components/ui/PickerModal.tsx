import { Modal, Pressable, ScrollView, StyleSheet, Text, TouchableWithoutFeedback, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTapOutsideClose } from "@/hooks/useTapOutsideClose";
import { colors, fontFamily, radius, spacing } from "@/theme/tokens";

export interface PickerOption {
  id: string;
  label: string;
}

export interface PickerModalProps {
  visible: boolean;
  title: string;
  options: PickerOption[];
  selectedId?: string | null;
  clearLabel?: string;
  onSelect: (id: string | null) => void;
  onClose: () => void;
}

// Simple centered picker sheet for short admin-managed lists (collections, discounts).
export function PickerModal({ visible, title, options, selectedId, clearLabel, onSelect, onClose }: PickerModalProps) {
  const insets = useSafeAreaInsets();
  const { OutsideTap } = useTapOutsideClose(visible ? onClose : undefined);

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <OutsideTap>
        <View style={styles.overlay}>
          <TouchableWithoutFeedback>
            <View style={[styles.panel, { marginTop: insets.top + 40, marginBottom: insets.bottom + 40 }]}>
              <View style={styles.header}>
                <Text style={styles.title}>{title}</Text>
              </View>
              <ScrollView style={styles.body} contentContainerStyle={{ paddingVertical: spacing.sm }}>
                {!!clearLabel && (
                  <Row label={clearLabel} active={!selectedId} onPress={() => onSelect(null)} />
                )}
                {options.map((opt) => (
                  <Row key={opt.id} label={opt.label} active={selectedId === opt.id} onPress={() => onSelect(opt.id)} />
                ))}
              </ScrollView>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </OutsideTap>
    </Modal>
  );
}

function Row({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}>
      <View style={[styles.dot, active ? styles.dotActive : styles.dotInactive]} />
      <Text style={[styles.rowLabel, active && styles.rowLabelActive]} numberOfLines={1}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.6)", justifyContent: "center", paddingHorizontal: 24 },
  panel: {
    maxHeight: 420,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    overflow: "hidden",
  },
  header: {
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSoft,
  },
  title: { color: colors.textPrimary, fontSize: 14, fontWeight: "600" },
  body: { paddingHorizontal: spacing.sm },
  row: { flexDirection: "row", alignItems: "center", gap: 11, paddingVertical: 12, paddingHorizontal: 10, borderRadius: 10 },
  rowPressed: { backgroundColor: colors.cardHover },
  dot: { width: 8, height: 8, borderRadius: 4 },
  dotActive: { backgroundColor: colors.accent },
  dotInactive: { backgroundColor: colors.border },
  rowLabel: { flex: 1, color: colors.textSecondary, fontSize: 13, fontFamily: fontFamily.mono },
  rowLabelActive: { color: colors.textPrimary, fontWeight: "600" },
});

export default PickerModal;
