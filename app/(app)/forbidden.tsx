import { Pressable, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTranslation } from "@/hooks/useTranslation";
import { colors, fontFamily, radius, spacing } from "@/theme/tokens";

// 403 screen — reachable when a protected action/route responds with 403 Forbidden.
export default function ForbiddenScreen() {
  const { t } = useTranslation();

  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace("/(app)");
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <Text style={styles.code}>403</Text>
        <Text style={styles.title}>{t("common.forbidden.title")}</Text>
        <Text style={styles.subtitle}>{t("common.forbidden.subtitle")}</Text>
        <Pressable onPress={goBack} style={styles.button}>
          <Text style={styles.buttonText}>{t("common.forbidden.action")}</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  container: { flex: 1, alignItems: "center", justifyContent: "center", padding: spacing.xxl, gap: 12 },
  code: { fontFamily: fontFamily.monoBold, fontSize: 48, color: colors.danger },
  title: { color: colors.textPrimary, fontSize: 18, fontWeight: "700" },
  subtitle: { color: colors.textMuted, fontSize: 13, textAlign: "center", marginBottom: 12 },
  button: {
    height: 48,
    paddingHorizontal: 24,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonText: { color: colors.textPrimary, fontWeight: "700", fontSize: 14 },
});
