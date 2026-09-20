import { Redirect, Stack } from "expo-router";
import { useAuthStore } from "@/store/authStore";
import { colors } from "@/theme/tokens";

// Protected-route guard: redirect to sign-in if there's no session. Wraps a Stack so
// child screens (order detail, chat thread, notifications, product detail) push on top
// of the tabbed shell (index.tsx) with the design's slide-in transition.
export default function AppLayout() {
  const accessToken = useAuthStore((s) => s.accessToken);
  if (!accessToken) return <Redirect href="/(auth)/sign-in" />;

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: "slide_from_right",
        contentStyle: { backgroundColor: colors.bg },
      }}
    >
      <Stack.Screen name="index" />
      <Stack.Screen name="orders/[orderNumber]" />
      <Stack.Screen name="chat/[roomId]" />
      <Stack.Screen name="notifications/index" />
      <Stack.Screen name="product/[slug]" />
      <Stack.Screen name="article/[slug]" />
      <Stack.Screen name="permission-groups/index" />
      <Stack.Screen name="forbidden" options={{ animation: "fade" }} />
    </Stack>
  );
}
