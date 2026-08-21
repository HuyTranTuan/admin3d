import { useCallback, useEffect, useMemo, useState } from "react";
import { RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { useAuth } from "@/hooks/useAuth";
import { useTranslation } from "@/hooks/useTranslation";
import { chatService } from "@/services/chatService";
import { ChatRow } from "@/components/chat/ChatRow";
import { Pill } from "@/components/ui/Pill";
import { EmptyState } from "@/components/ui/EmptyState";
import { LoadingState } from "@/components/ui/LoadingState";
import { colors, fontFamily, spacing } from "@/theme/tokens";
import { formatRelative, initialsFrom } from "@/utils/format";
import type { InternalChatRoom, SupportChatRoom } from "@/types/models";

interface ChatRowData {
  id: string;
  name: string;
  role: string;
  initials: string;
  lastMessage: string;
  time: string;
  unreadCount: number;
  online: boolean;
  onOpen: () => void;
}

// Merges /chat/internal-rooms (staff+admin) and /chat/rooms (customer support) into one
// filterable list, matching the design's grouped-by-role chat tab.
export function ChatListScreen() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [filter, setFilter] = useState<"All" | "StaffAdmin" | "Customers">("All");
  const [internalRooms, setInternalRooms] = useState<InternalChatRoom[]>([]);
  const [supportRooms, setSupportRooms] = useState<SupportChatRoom[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    const [internal, support] = await Promise.all([
      chatService.getInternalRooms().catch(() => []),
      chatService.getRooms().catch(() => []),
    ]);
    setInternalRooms(Array.isArray(internal) ? internal : (internal as any)?.data || []);
    setSupportRooms(Array.isArray(support) ? support : (support as any)?.data || []);
  }, []);

  useEffect(() => {
    setLoading(true);
    load().finally(() => setLoading(false));
  }, [load]);

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const groups = useMemo(() => {
    const staffGroup: ChatRowData[] = [];
    const adminGroup: ChatRowData[] = [];
    internalRooms.forEach((room) => {
      const other = String(room.participant1?.id) === String(user?.id) ? room.participant2 : room.participant1;
      if (!other) return;
      const row: ChatRowData = {
        id: `internal:${room.id}`,
        name: other.fullName || other.email,
        role: other.role || "STAFF",
        initials: initialsFrom(other.fullName || other.email),
        lastMessage: room.lastMessage?.content || "",
        time: formatRelative(room.updatedAt || room.createdAt),
        unreadCount: room.unreadCount || 0,
        online: false,
        onOpen: () =>
          router.push({
            pathname: "/(app)/chat/[roomId]",
            params: { roomId: String(room.id), internal: "1", name: other.fullName || other.email },
          }),
      };
      if (other.role === "ADMIN") adminGroup.push(row);
      else staffGroup.push(row);
    });

    const customerGroup: ChatRowData[] = supportRooms.map((room) => ({
      id: `support:${room.id}`,
      name: room.customer?.fullName || room.customer?.email || `Customer ${room.customerId}`,
      role: "CUSTOMER",
      initials: initialsFrom(room.customer?.fullName || room.customer?.email),
      lastMessage: room.lastMessage?.content || "",
      time: formatRelative(room.updatedAt || room.createdAt),
      unreadCount: room.unreadCount || 0,
      online: false,
      onOpen: () =>
        router.push({
          pathname: "/(app)/chat/[roomId]",
          params: { roomId: String(room.id), internal: "0", name: room.customer?.fullName || room.customer?.email || "" },
        }),
    }));

    const all = [
      { key: "Staff", label: t("chat.groupStaff"), rows: staffGroup },
      { key: "Admin", label: t("chat.groupAdmin"), rows: adminGroup },
      { key: "Customers", label: t("chat.groupCustomers"), rows: customerGroup },
    ];

    if (filter === "All") return all.filter((g) => g.rows.length > 0);
    if (filter === "StaffAdmin") return all.filter((g) => g.key !== "Customers" && g.rows.length > 0);
    return all.filter((g) => g.key === "Customers" && g.rows.length > 0);
  }, [internalRooms, supportRooms, user?.id, filter, t]);

  const totalRows = groups.reduce((sum, g) => sum + g.rows.length, 0);

  if (loading) return <LoadingState />;

  return (
    <View style={{ flex: 1 }}>
      <View style={styles.filterRow}>
        <Pill label={t("chat.filterAll")} active={filter === "All"} onPress={() => setFilter("All")} />
        <Pill label={t("chat.filterStaff")} active={filter === "StaffAdmin"} onPress={() => setFilter("StaffAdmin")} />
        <Pill label={t("chat.filterCustomers")} active={filter === "Customers"} onPress={() => setFilter("Customers")} />
      </View>

      <ScrollView
        contentContainerStyle={{ paddingBottom: 40 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.accent} />}
      >
        {totalRows === 0 ? (
          <View style={{ paddingHorizontal: spacing.xl }}>
            <EmptyState message={t("chat.empty")} />
          </View>
        ) : (
          groups.map((group) => (
            <View key={group.key}>
              <View style={styles.groupHeader}>
                <Text style={styles.groupLabel}>{group.label}</Text>
                <Text style={styles.groupCount}>
                  {group.rows.length} {group.rows.length === 1 ? t("chat.thread") : t("chat.threads")}
                </Text>
              </View>
              <View style={styles.groupBody}>
                {group.rows.map((row) => (
                  <ChatRow
                    key={row.id}
                    initials={row.initials}
                    name={row.name}
                    role={row.role}
                    lastMessage={row.lastMessage}
                    time={row.time}
                    unreadCount={row.unreadCount}
                    online={row.online}
                    onPress={row.onOpen}
                  />
                ))}
              </View>
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  filterRow: { flexDirection: "row", gap: 8, paddingHorizontal: spacing.xl, paddingBottom: 16, paddingTop: 4 },
  groupHeader: {
    paddingHorizontal: spacing.xl,
    paddingBottom: 6,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  groupLabel: {
    fontFamily: fontFamily.mono,
    fontSize: 10,
    letterSpacing: 2,
    color: colors.textMuted,
    textTransform: "uppercase",
  },
  groupCount: { fontFamily: fontFamily.mono, fontSize: 10, color: "#4D4D55" },
  groupBody: { paddingHorizontal: 14, paddingVertical: 6, paddingBottom: 20, gap: 2 },
});

export default ChatListScreen;
