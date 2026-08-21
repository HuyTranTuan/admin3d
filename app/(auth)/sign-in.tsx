import { useState } from "react";
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "@/hooks/useAuth";
import { useTranslation } from "@/hooks/useTranslation";
import { useToast } from "@/hooks/useToast";
import { colors, radius, spacing, fontFamily } from "@/theme/tokens";

export default function SignInScreen() {
  const { t } = useTranslation();
  const { handleSignIn } = useAuth();
  const { toastTopRight } = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async () => {
    if (!email.trim() || !password) return;
    setSubmitting(true);
    try {
      const result = await handleSignIn({ email: email.trim(), password });
      if (!result) toastTopRight("error", t("auth.invalidCredentials"));
    } catch {
      // api.ts already toasts the backend error message
    } finally {
      setSubmitting(false);
    }
  };
  console.log("CHECK ENV:", process.env.EXPO_PUBLIC_API_BASE_URL);

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <View style={styles.container}>
          <View style={styles.brand}>
            <Text style={styles.kicker}>ARTIVOX</Text>
            {/* <Text style={styles.title}>{t("auth.title")}</Text> */}
            <Text style={styles.subtitle}>{t("auth.subtitle")}</Text>
          </View>

          <View style={styles.form}>
            <View style={styles.field}>
              <Text style={styles.label}>{t("auth.email")}</Text>
              <TextInput
                value={email}
                onChangeText={setEmail}
                placeholder="you@artivox.shop"
                placeholderTextColor={colors.textFaint}
                autoCapitalize="none"
                autoComplete="email"
                keyboardType="email-address"
                style={styles.input}
              />
            </View>
            <View style={styles.field}>
              <Text style={styles.label}>{t("auth.password")}</Text>
              <TextInput
                value={password}
                onChangeText={setPassword}
                placeholder="••••••••"
                placeholderTextColor={colors.textFaint}
                secureTextEntry
                autoComplete="password"
                style={styles.input}
              />
            </View>

            <Pressable
              onPress={onSubmit}
              disabled={submitting || !email.trim() || !password}
              style={({ pressed }) => [styles.submit, (submitting || !email.trim() || !password) && styles.submitDisabled, pressed && styles.submitPressed]}
            >
              {submitting ? <ActivityIndicator color={colors.accentOn} /> : <Text style={styles.submitText}>{t("auth.signIn")}</Text>}
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  container: { flex: 1, justifyContent: "center", padding: spacing.xxl, gap: 40 },
  brand: { gap: 6, alignItems: "center" },
  kicker: {
    fontFamily: fontFamily.mono,
    fontSize: 25,
    letterSpacing: 3,
    color: colors.accent,
  },
  title: { color: colors.textPrimary, fontSize: 24, fontWeight: "700" },
  subtitle: { color: colors.textMuted, fontSize: 13, textAlign: "center" },
  form: { gap: spacing.lg },
  field: { gap: spacing.sm },
  label: { color: colors.textSecondary, fontSize: 12, fontWeight: "600" },
  input: {
    height: 52,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    paddingHorizontal: 14,
    color: colors.textPrimary,
    fontSize: 15,
  },
  submit: {
    height: 52,
    borderRadius: radius.lg,
    backgroundColor: colors.accent,
    alignItems: "center",
    justifyContent: "center",
    marginTop: spacing.sm,
  },
  submitPressed: { opacity: 0.85 },
  submitDisabled: { opacity: 0.5 },
  submitText: { color: colors.accentOn, fontSize: 15, fontWeight: "700" },
});
