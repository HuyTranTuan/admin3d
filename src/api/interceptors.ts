import type { AxiosInstance } from "axios";
import { useAuthStore } from "@/store/authStore";

// Mirrors admin/src/api/interceptors.js — single-flight 401 refresh queue, ported to
// AsyncStorage-backed useAuthStore instead of sessionStorage.
let isRefreshing = false;
let failedQueue: { resolve: (token: string) => void; reject: (error: unknown) => void }[] = [];

const processQueue = (error: unknown, token: string | null = null) => {
  failedQueue.forEach(({ resolve, reject }) => {
    if (token) resolve(token);
    else reject(error);
  });
  failedQueue = [];
};

export const applyAxiosInterceptors = (axiosClient: AxiosInstance) => {
  axiosClient.interceptors.request.use((config) => {
    const token = useAuthStore.getState().accessToken;
    if (token) {
      config.headers = config.headers || ({} as typeof config.headers);
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  });

  axiosClient.interceptors.response.use(
    (response) => response,
    async (error) => {
      const originalRequest = error.config;

      if (error?.response?.status !== 401 || originalRequest?._retry) {
        return Promise.reject(error);
      }

      originalRequest._retry = true;

      const { refreshToken, signOut } = useAuthStore.getState();

      if (!refreshToken) {
        signOut();
        return Promise.reject(error);
      }

      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then((token) => {
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return axiosClient(originalRequest);
        });
      }

      isRefreshing = true;

      try {
        const response = await fetch(`${axiosClient.defaults.baseURL}/auth/refresh-token`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ refreshToken }),
        });

        if (!response.ok) throw new Error("Refresh failed");

        const body = await response.json();
        const data = body?.data || body;

        useAuthStore.getState().refreshAuth({
          accessToken: data.accessToken,
          refreshToken: data.refreshToken || refreshToken,
        });

        processQueue(null, data.accessToken);

        originalRequest.headers.Authorization = `Bearer ${data.accessToken}`;
        return axiosClient(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        signOut();
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    },
  );
};
