import { Alert, Pressable, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { useAuth } from "@/hooks/useAuth";
import { useRBAC } from "@/hooks/useRBAC";
import { useTranslation } from "@/hooks/useTranslation";
import { useUiStore } from "@/store/uiStore";
import { colors } from "@/theme/tokens";
import { DropdownPanel } from "@/components/shell/DropdownPanel";

export interface AccountPanelProps {
  visible: boolean;
  onClose: () => void;
}

export function AccountPanel({ visible, onClose }: AccountPanelProps) {
  const { t } = useTranslation();
  const { user, handleSignOut } = useAuth();
  const { isAdmin } = useRBAC();
  const currentLanguage = useUiStore((s) => s.currentLanguage);
  const setCurrentLanguage = useUiStore((s) => s.setCurrentLanguage);

  const confirmSignOut = () => {
    Alert.alert(t("account.title"), t("account.signOutConfirm"), [
      { text: t("common.cancel"), style: "cancel" },
      {
        text: t("common.signOut"),
        style: "destructive",
        onPress: () => {
          onClose();
          handleSignOut();
        },
      },
    ]);
  };

  return (
    <DropdownPanel visible={visible} onClose={onClose} title={t("account.title")} meta={user?.role}>
      <View style={styles.row}>
        <View style={[styles.dot, { backgroundColor: colors.accent }]} />
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text style={styles.rowTitle} numberOfLines={1}>
            {user?.fullName || user?.email}
          </Text>
          <Text style={styles.rowSub} numberOfLines={1}>
            {user?.email}
          </Text>
        </View>
      </View>

      <Pressable
        onPress={() => setCurrentLanguage(currentLanguage === "en" ? "vi" : "en")}
        style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
      >
        <View style={[styles.dot, { backgroundColor: colors.textSecondary }]} />
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text style={styles.rowTitle}>{t("account.language")}</Text>
          <Text style={styles.rowSub}>{currentLanguage === "en" ? "EN → Tiếng Việt" : "VI → English"}</Text>
        </View>
      </Pressable>

      {isAdmin && (
        <Pressable
          onPress={() => {
            onClose();
            router.push("/(app)/permission-groups");
          }}
          style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
        >
          <View style={[styles.dot, { backgroundColor: colors.accent }]} />
          <Text style={styles.rowTitle}>{t("account.permissionGroups")}</Text>
        </Pressable>
      )}

      <Pressable onPress={confirmSignOut} style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}>
        <View style={[styles.dot, { backgroundColor: colors.danger }]} />
        <Text style={[styles.rowTitle, { color: colors.danger }]}>{t("common.signOut")}</Text>
      </Pressable>
    </DropdownPanel>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 11,
    paddingVertical: 11,
    paddingHorizontal: 10,
    borderRadius: 10,
  },
  rowPressed: { backgroundColor: colors.cardHover },
  dot: { width: 7, height: 7, borderRadius: 4, marginTop: 5 },
  rowTitle: { color: colors.textPrimary, fontSize: 12.5, fontWeight: "600", marginBottom: 2 },
  rowSub: { color: colors.textMuted, fontSize: 11.5 },
});

export default AccountPanel;
