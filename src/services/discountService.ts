import { GET } from "@/api/api";
import type { Discount } from "@/types/models";

// Admin/staff-scoped full discount list, used to populate the product catalog-assignment picker.
export const discountService = {
  listAll: async (): Promise<Discount[]> => {
    const res: any = await GET("/discounts/admin");
    return Array.isArray(res) ? res : res?.data || [];
  },
};

export default discountService;
