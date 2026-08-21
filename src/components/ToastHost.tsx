import { useEffect, useRef } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, { FadeInDown, FadeOutUp, FadeInUp, FadeOutDown } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useToastStore, type Toast as ToastData } from "@/store/toastStore";
import { colors, radius, spacing } from "@/theme/tokens";

const TONES: Record<string, string> = {
  success: colors.success,
  error: colors.danger,
  warning: colors.warning,
  info: colors.accent,
};

function Toast({ toast }: { toast: ToastData }) {
  const dismiss = useToastStore((s) => s.dismiss);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    timer.current = setTimeout(() => dismiss(toast.id), toast.duration || 4000);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [toast.id, toast.duration, dismiss]);

  const isTop = toast.position !== "bottom";
  const tone = TONES[toast.type] || TONES.info;

  return (
    <Animated.View
      entering={isTop ? FadeInDown : FadeInUp}
      exiting={isTop ? FadeOutUp : FadeOutDown}
      style={[styles.toast, { borderColor: tone }]}
    >
      <View style={[styles.dot, { backgroundColor: tone }]} />
      <Text style={styles.text} numberOfLines={3}>
        {toast.message}
      </Text>
    </Animated.View>
  );
}

// Mounted once at the root layout — renders the current toast queue split top/bottom.
export function ToastHost() {
  const toasts = useToastStore((s) => s.toasts);
  const insets = useSafeAreaInsets();

  const top = toasts.filter((t) => t.position !== "bottom");
  const bottom = toasts.filter((t) => t.position === "bottom");

  return (
    <>
      {top.length > 0 && (
        <View pointerEvents="box-none" style={[styles.container, { top: insets.top + 8 }]}>
          {top.map((toast) => (
            <Toast key={toast.id} toast={toast} />
          ))}
        </View>
      )}
      {bottom.length > 0 && (
        <View pointerEvents="box-none" style={[styles.container, { bottom: insets.bottom + 96 }]}>
          {bottom.map((toast) => (
            <Toast key={toast.id} toast={toast} />
          ))}
        </View>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    left: spacing.lg,
    right: spacing.lg,
    zIndex: 999,
    gap: spacing.sm,
  },
  toast: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderRadius: radius.lg,
    paddingVertical: 12,
    paddingHorizontal: 14,
    shadowColor: "#000",
    shadowOpacity: 0.4,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  text: {
    flex: 1,
    color: colors.textPrimary,
    fontSize: 13,
  },
});

export default ToastHost;
