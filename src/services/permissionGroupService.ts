import { GET } from "@/api/api";
import type { PermissionGroup } from "@/types/models";

// Read-only port of admin/src/services/permissionGroupService.js — used for RBAC display only.
export const permissionGroupService = {
  getAll: (): Promise<PermissionGroup[]> => GET("/admin/permission-groups"),
  getById: (id: string | number): Promise<PermissionGroup> => GET(`/admin/permission-groups/${id}`),
};

export default permissionGroupService;
