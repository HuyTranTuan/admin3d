import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { useTranslation } from "@/hooks/useTranslation";
import { useRBAC } from "@/hooks/useRBAC";
import { useToast } from "@/hooks/useToast";
import { useTapOutsideClose } from "@/hooks/useTapOutsideClose";
import { permissionGroupService } from "@/services/permissionGroupService";
import { DetailHeader } from "@/components/shell/DetailHeader";
import { LoadingState } from "@/components/ui/LoadingState";
import { EmptyState } from "@/components/ui/EmptyState";
import { Pill } from "@/components/ui/Pill";
import { colors, fontFamily, radius, spacing } from "@/theme/tokens";
import type { PermissionGroup } from "@/types/models";

// Mirrors the RESOURCE/ACTION enum in be/prisma/schema/1_config.prisma and useRBAC's
// canOrder/canArticle/etc. helpers — the same set the admin web app's PermissionGroupsPage uses.
const RESOURCE_ACTIONS: Record<string, string[]> = {
  ORDER: ["VIEW", "CREATE", "UPDATE", "APPROVED", "DELETE"],
  ARTICLE: ["VIEW", "CREATE", "UPDATE", "APPROVED", "DELETE"],
  MODEL: ["VIEW", "CREATE", "UPDATE", "DELETE"],
  TOY: ["VIEW", "CREATE", "UPDATE", "DELETE"],
  TOOL: ["VIEW", "CREATE", "UPDATE", "DELETE"],
  MATERIAL: ["VIEW", "CREATE", "UPDATE", "DELETE"],
  COLLECTION: ["VIEW", "CREATE", "UPDATE", "DELETE"],
  DISCOUNT: ["VIEW", "CREATE", "UPDATE", "DELETE"],
  USER: ["VIEW", "MANAGE"],
};
const RESOURCE_ORDER = Object.keys(RESOURCE_ACTIONS);
const permKey = (resource: string, action: string) => `${resource}_${action}`;

export default function PermissionGroupsScreen() {
  const { t } = useTranslation();
  const { isAdmin } = useRBAC();
  const { toastTopRight } = useToast();

  const [groups, setGroups] = useState<PermissionGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<PermissionGroup | null | false>(null); // null=closed, false=new, obj=edit

  const load = useCallback(async () => {
    try {
      const data = await permissionGroupService.getAll();
      setGroups(Array.isArray(data) ? data : []);
    } catch {
      setGroups([]);
    }
  }, []);

  useEffect(() => {
    setLoading(true);
    load().finally(() => setLoading(false));
  }, [load]);

  const handleSave = async (name: string, permissions: string[], id?: number) => {
    try {
      if (id) {
        await permissionGroupService.update(id, { namePermissionGroup: name, permissions });
        toastTopRight("success", t("permGroup.updateSuccess"));
      } else {
        await permissionGroupService.create({ namePermissionGroup: name, permissions });
        toastTopRight("success", t("permGroup.createSuccess"));
      }
      setEditing(null);
      load();
    } catch {
      // api.ts already toasts
    }
  };

  const confirmDelete = (group: PermissionGroup) => {
    Alert.alert(t("permGroup.deleteTitle"), t("permGroup.deleteConfirm", { name: group.namePermissionGroup }), [
      { text: t("common.cancel"), style: "cancel" },
      {
        text: t("common.delete"),
        style: "destructive",
        onPress: async () => {
          try {
            await permissionGroupService.remove(group.id);
            toastTopRight("success", t("permGroup.deleteSuccess"));
            load();
          } catch {
            // api.ts already toasts
          }
        },
      },
    ]);
  };

  if (!isAdmin) {
    return (
      <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
        <DetailHeader kicker={t("permGroup.kicker")} title={t("permGroup.title")} />
        <View style={{ padding: spacing.xl }}>
          <EmptyState message={t("common.forbidden.subtitle")} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <DetailHeader
        kicker={t("permGroup.kicker")}
        title={t("permGroup.title")}
        right={
          <Pressable onPress={() => setEditing(false)} style={styles.addButton} hitSlop={6}>
            <Text style={styles.addButtonText}>+</Text>
          </Pressable>
        }
      />

      {loading ? (
        <LoadingState />
      ) : (
        <ScrollView contentContainerStyle={styles.content}>
          {groups.length === 0 ? (
            <EmptyState message={t("permGroup.empty")} />
          ) : (
            groups.map((group) => (
              <View key={group.id} style={styles.card}>
                <View style={styles.cardHeader}>
                  <Text style={styles.cardTitle} numberOfLines={1}>
                    {group.namePermissionGroup}
                  </Text>
                  <Text style={styles.cardMeta}>
                    {t("permGroup.staffCount", { count: group._count?.adminUsers ?? 0 })}
                  </Text>
                </View>
                <Text style={styles.cardSub}>
                  {group.permissions.length === 0
                    ? t("permGroup.noPerms")
                    : t("permGroup.permCount", { count: group.permissions.length })}
                </Text>
                <View style={styles.cardActions}>
                  <Pressable onPress={() => setEditing(group)} style={styles.actionButton}>
                    <Text style={styles.actionButtonText}>{t("common.edit")}</Text>
                  </Pressable>
                  <Pressable onPress={() => confirmDelete(group)} style={[styles.actionButton, styles.deleteButton]}>
                    <Text style={styles.deleteButtonText}>{t("common.delete")}</Text>
                  </Pressable>
                </View>
              </View>
            ))
          )}
        </ScrollView>
      )}

      {editing !== null && (
        <GroupEditor
          group={editing || null}
          onClose={() => setEditing(null)}
          onSave={(name, permissions) => handleSave(name, permissions, editing ? editing.id : undefined)}
        />
      )}
    </SafeAreaView>
  );
}

function GroupEditor({
  group,
  onClose,
  onSave,
}: {
  group: PermissionGroup | null;
  onClose: () => void;
  onSave: (name: string, permissions: string[]) => Promise<void>;
}) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { OutsideTap } = useTapOutsideClose(onClose);
  const [name, setName] = useState(group?.namePermissionGroup ?? "");
  const [permissions, setPermissions] = useState<string[]>(group?.permissions ?? []);
  const [saving, setSaving] = useState(false);

  const toggle = (key: string) => {
    setPermissions((cur) => (cur.includes(key) ? cur.filter((p) => p !== key) : [...cur, key]));
  };

  const toggleResource = (resource: string) => {
    const keys = RESOURCE_ACTIONS[resource].map((a) => permKey(resource, a));
    const allActive = keys.every((k) => permissions.includes(k));
    setPermissions((cur) => (allActive ? cur.filter((p) => !keys.includes(p)) : [...new Set([...cur, ...keys])]));
  };

  const save = async () => {
    if (!name.trim()) return;
    setSaving(true);
    try {
      await onSave(name.trim(), permissions);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <OutsideTap>
        <View style={styles.overlay}>
          <TouchableWithoutFeedback>
            <View style={[styles.editorPanel, { marginTop: insets.top + 30, marginBottom: insets.bottom + 30 }]}>
              <View style={styles.editorHeader}>
                <Text style={styles.editorTitle}>{group ? t("permGroup.editTitle") : t("permGroup.createTitle")}</Text>
                <Pressable onPress={onClose} hitSlop={8}>
                  <Text style={styles.closeText}>{t("common.close")}</Text>
                </Pressable>
              </View>

              <ScrollView contentContainerStyle={styles.editorBody}>
                <Text style={styles.fieldLabel}>{t("permGroup.name")}</Text>
                <TextInput
                  value={name}
                  onChangeText={setName}
                  placeholder={t("permGroup.namePlaceholder")}
                  placeholderTextColor={colors.textFaint}
                  style={styles.input}
                />

                <Text style={[styles.fieldLabel, { marginTop: spacing.lg }]}>
                  {t("permGroup.permissions")} ({permissions.length})
                </Text>
                {RESOURCE_ORDER.map((resource) => (
                  <View key={resource} style={styles.resourceRow}>
                    <Pressable onPress={() => toggleResource(resource)} hitSlop={4}>
                      <Text style={styles.resourceLabel}>{resource}</Text>
                    </Pressable>
                    <View style={styles.pillWrap}>
                      {RESOURCE_ACTIONS[resource].map((action) => {
                        const key = permKey(resource, action);
                        return (
                          <Pill key={key} label={action} active={permissions.includes(key)} onPress={() => toggle(key)} />
                        );
                      })}
                    </View>
                  </View>
                ))}
              </ScrollView>

              <View style={styles.editorFooter}>
                <Pressable onPress={onClose} style={styles.footerButton} disabled={saving}>
                  <Text style={styles.footerButtonText}>{t("common.cancel")}</Text>
                </Pressable>
                <Pressable
                  onPress={save}
                  style={[styles.footerButton, styles.saveButton]}
                  disabled={saving || !name.trim()}
                >
                  {saving ? <ActivityIndicator color={colors.accentOn} /> : <Text style={styles.saveButtonText}>{t("common.save")}</Text>}
                </Pressable>
              </View>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </OutsideTap>
    </Modal>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surface },
  content: { padding: spacing.xl, gap: 12, backgroundColor: colors.bg, flexGrow: 1 },
  addButton: {
    width: 40,
    height: 40,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.accentBorder,
    backgroundColor: colors.accentSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  addButtonText: { color: colors.accent, fontSize: 20, fontWeight: "700", marginTop: -2 },
  card: {
    padding: 15,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    gap: 8,
  },
  cardHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 10 },
  cardTitle: { flex: 1, color: colors.textPrimary, fontSize: 14, fontWeight: "700" },
  cardMeta: { fontFamily: fontFamily.mono, fontSize: 10, color: colors.textMuted },
  cardSub: { color: colors.textSecondary, fontSize: 12 },
  cardActions: { flexDirection: "row", gap: 10, marginTop: 4 },
  actionButton: {
    flex: 1,
    height: 38,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.cardAlt,
    alignItems: "center",
    justifyContent: "center",
  },
  actionButtonText: { color: colors.textPrimary, fontSize: 12.5, fontWeight: "600" },
  deleteButton: { borderColor: colors.dangerBorder, backgroundColor: colors.dangerSoft },
  deleteButtonText: { color: colors.danger, fontSize: 12.5, fontWeight: "600" },

  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.6)", justifyContent: "center", paddingHorizontal: 20 },
  editorPanel: {
    maxHeight: "100%",
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    overflow: "hidden",
  },
  editorHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.lg,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSoft,
  },
  editorTitle: { color: colors.textPrimary, fontSize: 14, fontWeight: "700" },
  closeText: { color: colors.textMuted, fontSize: 12.5 },
  editorBody: { padding: spacing.lg, gap: 6 },
  fieldLabel: {
    fontFamily: fontFamily.mono,
    fontSize: 10,
    letterSpacing: 1.2,
    color: colors.textMuted,
    textTransform: "uppercase",
    marginBottom: 6,
  },
  input: {
    height: 44,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.cardAlt,
    paddingHorizontal: 12,
    color: colors.textPrimary,
    fontSize: 13.5,
  },
  resourceRow: { marginTop: 14, gap: 8 },
  resourceLabel: {
    fontFamily: fontFamily.mono,
    fontSize: 11,
    letterSpacing: 1,
    color: colors.textSecondary,
    fontWeight: "700",
  },
  pillWrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  editorFooter: {
    flexDirection: "row",
    gap: 10,
    padding: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.borderSoft,
  },
  footerButton: {
    flex: 1,
    height: 46,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.cardAlt,
    alignItems: "center",
    justifyContent: "center",
  },
  footerButtonText: { color: colors.textPrimary, fontSize: 13.5, fontWeight: "600" },
  saveButton: { borderColor: colors.accent, backgroundColor: colors.accent, flex: 1.4 },
  saveButtonText: { color: colors.accentOn, fontSize: 13.5, fontWeight: "700" },
});
