import { DEL, GET, PATCH, POST } from "@/api/api";
import type { PermissionGroup } from "@/types/models";

export interface SavePermissionGroupParams {
  namePermissionGroup: string;
  permissions: string[];
}

// Port of admin/src/services/staff/permissionGroupService.js — full CRUD, ADMIN-only on the backend.
export const permissionGroupService = {
  getAll: async (): Promise<PermissionGroup[]> => {
    const res: any = await GET("/admin/permission-groups");
    return Array.isArray(res) ? res : res?.data || [];
  },
  getById: (id: string | number): Promise<PermissionGroup> => GET(`/admin/permission-groups/${id}`),
  create: (data: SavePermissionGroupParams): Promise<PermissionGroup> => POST("/admin/permission-groups", data),
  update: (id: string | number, data: SavePermissionGroupParams): Promise<PermissionGroup> =>
    PATCH(`/admin/permission-groups/${id}`, data),
  remove: (id: string | number) => DEL(`/admin/permission-groups/${id}`),
};

export default permissionGroupService;
