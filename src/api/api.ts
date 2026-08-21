import axios, { AxiosRequestConfig } from "axios";
import { ENV } from "@/config/env";
import { applyAxiosInterceptors } from "@/api/interceptors";
import { useToastStore } from "@/store/toastStore";
import { useAuthStore } from "@/store/authStore";
import { router } from "expo-router";

// Central axios instance — mirrors admin/src/api/axios.js's contract (http.get/post/put/patch/del,
// envelope unwrap, toast-on-error) so the service layer here reads exactly like the web admin's.
export const apiClient = axios.create({
  baseURL: ENV.API_BASE_URL,
  timeout: 60000,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

applyAxiosInterceptors(apiClient);

type CallConfig = AxiosRequestConfig & { hideToast?: boolean; hideForbiddenRedirect?: boolean };

const defaultErrorMessage = (method: string) => {
  const m = method.toLowerCase();
  if (m === "post") return "Failed to create";
  if (m === "put" || m === "patch") return "Failed to update";
  if (m === "delete") return "Failed to delete";
  return "Operation failed";
};

const send = async (method: string, path: string, data?: unknown, config?: CallConfig) => {
  try {
    const response = await apiClient({ method, url: path, data, ...config });
    return response?.data;
  } catch (error: any) {
    const statusCode = error?.response?.status;
    const backendMessage = error?.response?.data?.message;

    // 401 on /auth/* is expected during sign-in/refresh flows — never toast those.
    const isAuthPath = path.includes("/auth");

    if (statusCode === 401) {
      // Interceptor already tried a refresh; a 401 reaching here means the session is dead.
      if (!isAuthPath) {
        useAuthStore.getState().signOut();
        if (!config?.hideToast) {
          useToastStore.getState().push({ type: "error", message: "Session expired — please sign in again" });
        }
        router.replace("/(auth)/sign-in");
      }
      return Promise.reject(error);
    }

    if (statusCode === 403) {
      if (!config?.hideToast) {
        useToastStore.getState().push({ type: "error", message: backendMessage || "You don't have permission to do this" });
      }
      if (!config?.hideForbiddenRedirect) {
        router.push("/(app)/forbidden");
      }
      return Promise.reject(error);
    }

    let message = defaultErrorMessage(method);
    if (statusCode && statusCode < 500 && backendMessage) {
      message = backendMessage;
    } else if (!statusCode) {
      message = "Network error — check your connection";
    }

    if (!config?.hideToast && !isAuthPath) {
      useToastStore.getState().push({ type: "error", message });
    }

    return Promise.reject(error);
  }
};

// Unwraps the backend's {status, message, data} envelope, keeping pagination metadata intact
// when present (list endpoints return {data, total, limit, skip, hasMore, pagination}).
const unwrap = (result: any) => {
  if (result?.pagination) return result;
  return result?.data ?? result;
};

export const GET = async (path: string, config?: CallConfig) => unwrap(await send("get", path, null, config));
export const POST = async (path: string, data?: unknown, config?: CallConfig) => unwrap(await send("post", path, data, config));
export const PUT = async (path: string, data?: unknown, config?: CallConfig) => unwrap(await send("put", path, data, config));
export const PATCH = async (path: string, data?: unknown, config?: CallConfig) => unwrap(await send("patch", path, data, config));
export const DEL = async (path: string, config?: CallConfig) => unwrap(await send("delete", path, null, config));

const api = { GET, POST, PUT, PATCH, DEL };
export default api;
