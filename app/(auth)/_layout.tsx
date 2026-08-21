import { Redirect, Slot } from "expo-router";
import { useAuthStore } from "@/store/authStore";

// If already signed in, bounce straight to the app shell instead of showing sign-in again.
export default function AuthLayout() {
  const accessToken = useAuthStore((s) => s.accessToken);
  if (accessToken) return <Redirect href="/(app)" />;
  return <Slot />;
}
