import { GET, PATCH } from "@/api/api";
import type { Product } from "@/types/models";

export interface UpdateProductParams {
  collectionId?: string | number | null;
  discountCampainId?: string | number | null;
}

export interface ListProductsParams {
  limit?: number;
  skip?: number;
  type?: string;
  search?: string;
  sortBy?: string;
  order?: string;
  [key: string]: unknown;
}

// Port of admin's product/catalog services — covers Showroom + Inventory + product detail.
const buildQuery = (params: Record<string, unknown> = {}) => {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== "") query.set(k, String(v));
  });
  const qs = query.toString();
  return qs ? `?${qs}` : "";
};

export const productService = {
  listProducts: (params: ListProductsParams = {}): Promise<Product[]> => GET(`/catalog/products${buildQuery(params)}`),
  getProductBySlug: (slug: string): Promise<Product> => GET(`/catalog/products/${slug}`),

  // Backend only supports reassigning collection/discount via this endpoint — no other
  // product fields (name, price, stock, description) are editable through the API.
  updateProduct: (id: string | number, data: UpdateProductParams): Promise<Product> =>
    PATCH(`/catalog/products/${id}`, data),
};

export default productService;
