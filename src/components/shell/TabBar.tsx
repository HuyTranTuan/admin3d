import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors } from "@/theme/tokens";

export interface TabDef {
  key: string;
  label: string;
}

export interface TabBarProps {
  tabs: TabDef[];
  activeKey: string;
  onSelect: (key: string) => void;
  badges?: Record<string, number>;
}

// Design's 82px 4-icon tab bar (Workspace/Showroom/Inventory/Chat), each icon a 2x2 dot grid
// whose fill pattern differs per tab (matches the mockup's abstract nav icon language).
const DOT_PATTERNS: Record<string, boolean[]> = {
  workspace: [true, false, false, false],
  showroom: [true, true, false, true],
  inventory: [true, true, true, false],
  chat: [true, true, true, true],
};

function TabIcon({ tabKey, active }: { tabKey: string; active: boolean }) {
  const pattern = DOT_PATTERNS[tabKey] || [true, false, false, false];
  return (
    <View style={styles.iconGrid}>
      {pattern.map((filled, i) => (
        <View
          key={i}
          style={[
            styles.dot,
            filled
              ? { backgroundColor: active ? colors.accent : colors.textSecondary }
              : { borderWidth: 1.5, borderColor: active ? colors.accent : colors.textSecondary },
          ]}
        />
      ))}
    </View>
  );
}

export function TabBar({ tabs, activeKey, onSelect, badges = {} }: TabBarProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingBottom: Math.max(insets.bottom, 10) }]}>
      {tabs.map((tab) => {
        const active = tab.key === activeKey;
        const badgeCount = badges[tab.key];
        return (
          <Pressable key={tab.key} onPress={() => onSelect(tab.key)} style={styles.tab}>
            <View>
              <TabIcon tabKey={tab.key} active={active} />
              {!!badgeCount && (
                <View style={styles.dotBadge}>
                  <Text style={styles.dotBadgeText}>{badgeCount > 9 ? "9+" : badgeCount}</Text>
                </View>
              )}
            </View>
            <Text style={[styles.label, { color: active ? colors.accent : colors.textMuted }]}>{tab.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    paddingTop: 8,
    paddingHorizontal: 8,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.borderSoft,
  },
  tab: {
    flex: 1,
    minHeight: 52,
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingHorizontal: 2,
  },
  iconGrid: {
    width: 20,
    height: 20,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 3,
  },
  dot: { width: 8, height: 8, borderRadius: 3 },
  label: { fontSize: 10, fontWeight: "600" },
  dotBadge: {
    position: "absolute",
    top: -6,
    right: -8,
    minWidth: 15,
    height: 15,
    paddingHorizontal: 3,
    borderRadius: 8,
    backgroundColor: colors.danger,
    alignItems: "center",
    justifyContent: "center",
  },
  dotBadgeText: { fontSize: 8, fontWeight: "700", color: "#fff" },
});

export default TabBar;
