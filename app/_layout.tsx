import { useEffect, useState } from "react";
import { StatusBar } from "expo-status-bar";
import { Slot } from "expo-router";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { View, ActivityIndicator } from "react-native";
import {
  useFonts,
  JetBrainsMono_400Regular,
  JetBrainsMono_500Medium,
  JetBrainsMono_700Bold,
} from "@expo-google-fonts/jetbrains-mono";
import { useAuthStore } from "@/store/authStore";
import { ToastHost } from "@/components/ToastHost";
import { colors } from "@/theme/tokens";

// Root layout: loads fonts, waits for the persisted auth store to hydrate from AsyncStorage,
// then renders the routed tree. Route groups (auth)/(app) handle the actual redirect logic.
export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    JetBrainsMono_400Regular,
    JetBrainsMono_500Medium,
    JetBrainsMono_700Bold,
  });
  const hasHydrated = useAuthStore((s) => s.hasHydrated);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (fontsLoaded && hasHydrated) setReady(true);
  }, [fontsLoaded, hasHydrated]);

  if (!ready) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bg, alignItems: "center", justifyContent: "center" }}>
        <ActivityIndicator color={colors.accent} />
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StatusBar style="light" backgroundColor={colors.bg} />
        <Slot />
        <ToastHost />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
