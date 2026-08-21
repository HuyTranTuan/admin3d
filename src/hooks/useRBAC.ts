import { useMemo } from "react";
import { useAuthStore } from "@/store/authStore";

// Verbatim port of admin/src/hooks/useRBAC.js — pure useMemo over the store, no DOM deps,
// so it copies over unchanged. Permission enforcement is client-side UI gating only —
// the backend authorizes at the ADMIN/STAFF role layer (see auth.middleware.js restrictTo).
const hasAction = (permissions: string[], action: string) => {
  if (!Array.isArray(permissions)) return false;
  return permissions.some((p) => p.endsWith(`_${action}`));
};

const hasResourceAction = (permissions: string[], resource: string, action: string) => {
  if (!Array.isArray(permissions)) return false;
  return permissions.includes(`${resource}_${action}`);
};

export const useRBAC = () => {
  const user = useAuthStore((s) => s.user);

  return useMemo(() => {
    const isAdmin = user?.role === "ADMIN";
    const rawGroup: any = user?.permissionGroup ?? user?.permission ?? null;
    const permissions: string[] =
      rawGroup?.permissions ?? (Array.isArray(rawGroup) ? rawGroup : null) ?? [];

    const can = (resource: string, action: string) => isAdmin || hasResourceAction(permissions, resource, action);

    return {
      isAdmin,
      canCreate: isAdmin || hasAction(permissions, "CREATE"),
      canUpdate: isAdmin || hasAction(permissions, "UPDATE"),
      canDelete: isAdmin || hasAction(permissions, "DELETE"),
      canApprove: isAdmin || hasAction(permissions, "APPROVED"),
      canView: isAdmin || hasAction(permissions, "VIEW"),
      canManage: isAdmin || hasResourceAction(permissions, "USER", "MANAGE"),

      canOrder: (action: string) => can("ORDER", action),
      canArticle: (action: string) => can("ARTICLE", action),
      canModel: (action: string) => can("MODEL", action),
      canToy: (action: string) => can("TOY", action),
      canTool: (action: string) => can("TOOL", action),
      canMaterial: (action: string) => can("MATERIAL", action),
      canCollection: (action: string) => can("COLLECTION", action),
      canDiscount: (action: string) => can("DISCOUNT", action),
      canUser: (action: string) => can("USER", action),

      permissions,
    };
  }, [user]);
};

export default useRBAC;
