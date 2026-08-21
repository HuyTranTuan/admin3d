import { GET } from "@/api/api";
import type { Product } from "@/types/models";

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
};

export default productService;
