import { Pressable, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTranslation } from "@/hooks/useTranslation";
import { useAuthStore } from "@/store/authStore";
import { colors, fontFamily, radius, spacing } from "@/theme/tokens";

// Global 404 — expo-router renders this for any unmatched route.
export default function NotFoundScreen() {
  const { t } = useTranslation();
  const accessToken = useAuthStore((s) => s.accessToken);

  const goHome = () => router.replace(accessToken ? "/(app)" : "/(auth)/sign-in");

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <Text style={styles.code}>404</Text>
        <Text style={styles.title}>{t("common.notFound.title")}</Text>
        <Text style={styles.subtitle}>{t("common.notFound.subtitle")}</Text>
        <Pressable onPress={goHome} style={styles.button}>
          <Text style={styles.buttonText}>{t("common.notFound.action")}</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  container: { flex: 1, alignItems: "center", justifyContent: "center", padding: spacing.xxl, gap: 12 },
  code: { fontFamily: fontFamily.monoBold, fontSize: 48, color: colors.accent },
  title: { color: colors.textPrimary, fontSize: 18, fontWeight: "700" },
  subtitle: { color: colors.textMuted, fontSize: 13, textAlign: "center", marginBottom: 12 },
  button: {
    height: 48,
    paddingHorizontal: 24,
    borderRadius: radius.lg,
    backgroundColor: colors.accent,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonText: { color: colors.accentOn, fontWeight: "700", fontSize: 14 },
});
