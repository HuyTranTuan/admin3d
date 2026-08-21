import { ActivityIndicator, StyleSheet, View } from "react-native";
import { colors, spacing } from "@/theme/tokens";

export interface LoadingStateProps {
  compact?: boolean;
}

export function LoadingState({ compact }: LoadingStateProps = {}) {
  return (
    <View style={[styles.container, compact && styles.compact]}>
      <ActivityIndicator color={colors.accent} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { paddingVertical: spacing.xxl * 1.5, alignItems: "center", justifyContent: "center" },
  compact: { paddingVertical: spacing.lg },
});

export default LoadingState;
