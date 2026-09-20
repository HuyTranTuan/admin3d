import { GET } from "@/api/api";
import type { Collection } from "@/types/models";

// Admin/staff-scoped full collection list, used to populate the product catalog-assignment picker.
// This endpoint is paginated server-side, so api.ts's unwrap() returns the whole
// {data, total, pagination} envelope rather than a bare array — unwrap it here.
export const collectionService = {
  listAll: async (): Promise<Collection[]> => {
    const res: any = await GET("/catalog/collections/admin/all");
    return Array.isArray(res) ? res : res?.data || [];
  },
};

export default collectionService;
