import { GET } from "@/api/api";

export interface DashboardData {
  widgets?: Record<string, number>;
  tables?: Record<string, unknown>;
  charts?: Record<string, unknown>;
}

// Port of admin/src/services/dashboardService.js.
export const dashboardService = {
  getAdminDashboard: async (): Promise<DashboardData | null> => {
    try {
      return await GET("/admin/dashboard", { hideToast: true });
    } catch {
      return null;
    }
  },
  getStaffDashboard: async (): Promise<DashboardData | null> => {
    try {
      return await GET("/admin/staff/dashboard", { hideToast: true });
    } catch {
      return null;
    }
  },
};

export default dashboardService;
