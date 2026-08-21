import type { ReactNode } from "react";
import { router } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, fontFamily } from "@/theme/tokens";

export interface DetailHeaderProps {
  kicker: string;
  title: string;
  onBack?: () => void;
  right?: ReactNode;
}

// The design's slide-in detail screen header: back chevron + kicker/title.
export function DetailHeader({ kicker, title, onBack, right }: DetailHeaderProps) {
  return (
    <View style={styles.container}>
      <Pressable onPress={onBack || (() => router.back())} style={styles.backButton} hitSlop={6}>
        <View style={styles.chevron} />
      </Pressable>
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text style={styles.kicker} numberOfLines={1}>
          {kicker}
        </Text>
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>
      </View>
      {right}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSoft,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    alignItems: "center",
    justifyContent: "center",
  },
  chevron: {
    width: 9,
    height: 9,
    borderLeftWidth: 1.8,
    borderBottomWidth: 1.8,
    borderColor: colors.textPrimary,
    transform: [{ rotate: "45deg" }],
    marginLeft: 3,
  },
  kicker: {
    fontFamily: fontFamily.mono,
    fontSize: 10,
    letterSpacing: 2,
    color: colors.textMuted,
    textTransform: "uppercase",
    marginBottom: 6,
  },
  title: { color: colors.textPrimary, fontSize: 17, fontWeight: "700" },
});

export default DetailHeader;
