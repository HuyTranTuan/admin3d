import { GET, PATCH, POST } from "@/api/api";
import type { Order, OrderStatus, PaymentStatus } from "@/types/models";

export interface ListOrdersParams {
  limit?: number;
  skip?: number;
  status?: OrderStatus;
  adminId?: string | number;
  customerId?: string | number;
}

// Port of admin/src/services/orderService.js — same endpoints/params, plus the
// OrdersPage.jsx convention of scoping non-admin STAFF to their assigned orders.
export const orderService = {
  listOrders: async ({ limit = 20, skip = 0, status, adminId, customerId }: ListOrdersParams = {}): Promise<Order[]> => {
    const query = new URLSearchParams();
    if (limit) query.set("limit", String(limit));
    if (skip) query.set("skip", String(skip));
    if (status) query.set("status", status);
    if (adminId) query.set("adminId", String(adminId));
    if (customerId) query.set("customerId", String(customerId));
    const qs = query.toString();
    return GET(`/orders${qs ? `?${qs}` : ""}`);
  },

  getOrderByNumber: (orderNumber: string): Promise<Order> => GET(`/orders/number/${orderNumber}`),

  approveOrder: (orderNumber: string) => PATCH(`/orders/${orderNumber}/approve`),

  cancelOrder: (orderNumber: string) => POST(`/orders/${orderNumber}/cancel`),

  updateOrderStatus: (orderNumber: string, status: OrderStatus) =>
    PATCH(`/orders/number/${orderNumber}/status`, { status }),

  updateOrderPaymentStatus: (orderNumber: string, paymentStatus: PaymentStatus) =>
    PATCH(`/orders/number/${orderNumber}/payment-status`, { paymentStatus }),

  sendOrderModels: (orderNumber: string) => POST(`/orders/number/${orderNumber}/send-models`),
};

export default orderService;
