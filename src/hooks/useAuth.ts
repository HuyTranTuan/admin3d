import { router } from "expo-router";
import { authService } from "@/services/authService";
import { useAuthStore } from "@/store/authStore";

// Port of admin/src/hooks/useAuth.js — same call shape, expo-router's router.replace()
// instead of react-router's useNavigate().
export const useAuth = () => {
  const { signIn, signOut, refreshAuth, user, accessToken, refreshToken, hasHydrated } = useAuthStore();

  const handleSignIn = async (payload: { email: string; password: string }) => {
    try {
      const response = await authService.signIn(payload);
      if (!response?.user) return null;
      signIn(response);
      router.replace("/(app)");
      return response;
    } catch (error) {
      // NẾU HÀM POST BỊ LỖI, NÓ SẼ RƠI VÀO ĐÂY!
      console.error("🚨 PHÁT HIỆN LỖI:", error);
    } finally {
    }
  };

  const handleSignOut = async () => {
    try {
      await authService.signOut();
    } catch {
      // ignore — always clear local session
    }
    signOut();
    router.replace("/(auth)/sign-in");
  };

  const handleRefreshToken = async () => {
    try {
      const response = await authService.refreshToken(refreshToken);
      if (!response) return null;
      refreshAuth(response);
      return response.accessToken;
    } catch {
      signOut();
      router.replace("/(auth)/sign-in");
      return null;
    }
  };

  return {
    user,
    accessToken,
    refreshToken,
    isAuthenticated: !!accessToken,
    hasHydrated,
    handleSignIn,
    handleSignOut,
    handleRefreshToken,
  };
};

export default useAuth;
