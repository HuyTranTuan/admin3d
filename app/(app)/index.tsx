import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTranslation } from "@/hooks/useTranslation";
import { useShellData } from "@/hooks/useShellData";
import { Header } from "@/components/shell/Header";
import { TabBar } from "@/components/shell/TabBar";
import { NotificationPanel } from "@/components/shell/NotificationPanel";
import { AccountPanel } from "@/components/shell/AccountPanel";
import { WorkspaceScreen } from "@/screens/WorkspaceScreen";
import { ShowroomScreen } from "@/screens/ShowroomScreen";
import { InventoryScreen } from "@/screens/InventoryScreen";
import { ChatListScreen } from "@/screens/ChatListScreen";
import { colors } from "@/theme/tokens";
import { initialsFrom } from "@/utils/format";

// The "biggest view": app shell owning Header, bottom TabBar, and the floating
// Notification/Account panels. Tab content swaps in-place (matching the design's
// single-content-area sc-if pattern) rather than via nested router tabs, so the
// header/tab-bar/panels never remount between tabs.
type TabKey = "workspace" | "showroom" | "inventory" | "chat";
type PanelKey = "notifications" | "account" | null;

export default function AppShell() {
  const { t } = useTranslation();
  const { user, notifications, unreadCount, markAsRead } = useShellData();
  const [activeTab, setActiveTab] = useState<TabKey>("workspace");
  const [panel, setPanel] = useState<PanelKey>(null);

  const tabs = [
    { key: "workspace", label: t("nav.workspace") },
    { key: "showroom", label: t("nav.showroom") },
    { key: "inventory", label: t("nav.inventory") },
    { key: "chat", label: t("nav.chat") },
  ];

  const headerCopy: Record<TabKey, { kicker: string; title: string }> = {
    workspace: { kicker: t("header.workspaceKicker"), title: t("header.workspaceTitle") },
    showroom: { kicker: t("header.showroomKicker"), title: t("header.showroomTitle") },
    inventory: { kicker: t("header.inventoryKicker"), title: t("header.inventoryTitle") },
    chat: { kicker: t("header.chatKicker"), title: t("header.chatTitle") },
  };
  const currentHeader = headerCopy[activeTab];

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <Header
        kicker={currentHeader.kicker}
        title={currentHeader.title}
        initials={initialsFrom(user?.fullName || user?.email)}
        unreadCount={unreadCount}
        onOpenNotifications={() => setPanel("notifications")}
        onOpenAccount={() => setPanel("account")}
      />

      <View style={styles.content}>
        {activeTab === "workspace" && <WorkspaceScreen />}
        {activeTab === "showroom" && <ShowroomScreen />}
        {activeTab === "inventory" && <InventoryScreen />}
        {activeTab === "chat" && <ChatListScreen />}
      </View>

      <TabBar tabs={tabs} activeKey={activeTab} onSelect={(key) => setActiveTab(key as TabKey)} />

      <NotificationPanel
        visible={panel === "notifications"}
        onClose={() => setPanel(null)}
        notifications={notifications}
        unreadCount={unreadCount}
        onMarkRead={markAsRead}
      />
      <AccountPanel visible={panel === "account"} onClose={() => setPanel(null)} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surface },
  content: { flex: 1, backgroundColor: colors.bg },
});
