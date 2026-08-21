import { GET, PATCH, POST } from "@/api/api";
import type { AuthUser } from "@/types/models";

export interface SignInResponse {
  user: AuthUser;
  accessToken: string;
  refreshToken: string;
}

export interface RefreshTokenResponse {
  accessToken: string;
  refreshToken?: string;
}

// Port of admin/src/services/authService.js.
export const authService = {
  signIn: (payload: { email: string; password: string }): Promise<SignInResponse> => POST("/auth/admin/login", payload),
  refreshToken: (refreshToken: string): Promise<RefreshTokenResponse> =>
    POST("/auth/refresh-token", { refreshToken }, { hideToast: true }),
  getMe: (): Promise<AuthUser> => GET("/auth/me"),
  signOut: () => POST("/auth/logout"),
  updateAccount: (data: Partial<AuthUser>) => PATCH("/auth/admin/account", data),
  changePassword: (data: { currentPassword: string; newPassword: string }) => PATCH("/auth/admin/change-password", data),
};

export default authService;
