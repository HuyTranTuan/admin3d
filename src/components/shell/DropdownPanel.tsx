import type { ReactNode } from "react";
import { Modal, StyleSheet, Text, TouchableWithoutFeedback, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTapOutsideClose } from "@/hooks/useTapOutsideClose";
import { colors, fontFamily, radius, spacing } from "@/theme/tokens";

export interface DropdownPanelProps {
  visible: boolean;
  onClose: () => void;
  title: string;
  meta?: string;
  children: ReactNode;
}

// Floating dropdown anchored top-right, matching the design's notif/account panel.
// Outside-tap-to-close comes from useTapOutsideClose's <OutsideTap> wrapper (backed by
// TouchableWithoutFeedback) around the backdrop; the panel itself is wrapped in a no-op
// TouchableWithoutFeedback so taps on its content don't bubble up and trigger onClose.
export function DropdownPanel({ visible, onClose, title, meta, children }: DropdownPanelProps) {
  const insets = useSafeAreaInsets();
  const { OutsideTap } = useTapOutsideClose(visible ? onClose : undefined);

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <OutsideTap>
        <View style={styles.overlay}>
          <TouchableWithoutFeedback>
            <View style={[styles.panel, { top: insets.top + 62 }]}>
              <View style={styles.header}>
                <Text style={styles.title}>{title}</Text>
                {!!meta && <Text style={styles.meta}>{meta}</Text>}
              </View>
              <View style={styles.body}>{children}</View>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </OutsideTap>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.6)" },
  panel: {
    position: "absolute",
    right: 14,
    width: 300,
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
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  title: { color: colors.textPrimary, fontSize: 14, fontWeight: "600" },
  meta: { fontFamily: fontFamily.mono, fontSize: 10, color: colors.textMuted },
  body: { padding: spacing.sm },
});

export default DropdownPanel;
