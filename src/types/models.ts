// Shared domain types mirrored from the backend Prisma schema (be/prisma/schema/*.prisma).
// Only the fields the app actually reads are modeled — not a full schema mirror.

export type AdminRole = "ADMIN" | "STAFF";

export type OrderStatus =
  | "PENDING"
  | "PAYMENT_CONFIRMED"
  | "PROCESSING"
  | "BEING_DELIVERED"
  | "DELIVERED"
  | "COMPLETED"
  | "CANCELED";

export type PaymentStatus = "PAID" | "PENDING" | "REFUNDED" | "REFUNDING" | "FAILED";
export type PaymentMethod = "COD" | "BANK_TRANSFER" | "ZALOPAY" | "VNPAY";
export type ProductType = "MODEL" | "MATERIAL" | "TOOL" | "TOY" | "CUSTOM_TOY";
export type DiscountType = "FIXED" | "PERCENT";
export type ChatMessageSender = "STAFF" | "CUSTOMER";
export type NotificationType =
  | "ORDER_CREATED"
  | "ORDER_APPROVED"
  | "ARTICLE_CREATED"
  | "ARTICLE_APPROVED"
  | "CHAT_MESSAGE"
  | "INTERNAL_MESSAGE";

export interface PermissionGroup {
  id: number;
  namePermissionGroup: string;
  permissions: string[];
  _count?: { adminUsers: number };
}

export interface AuthUser {
  id: string | number;
  email: string;
  fullName?: string;
  role: AdminRole;
  avatar?: string;
  permissionGroup?: PermissionGroup | string[] | null;
  permission?: PermissionGroup | string[] | null;
}

export interface Customer {
  id: string | number;
  email: string;
  fullName?: string;
}

export interface OrderItem {
  id: string | number;
  orderId: string | number;
  productId: string | number;
  quantity: number;
  product?: Product;
}

export interface DiscountOrder {
  id: string | number;
  discountCode: string;
  discountName: string;
  discountType: DiscountType;
  discountValue: number;
}

export interface Order {
  id: string | number;
  orderNumber: string;
  customerId: string | number;
  assignedAdminId?: string | number | null;
  shippingAddress: string;
  note?: string;
  shippingFee: number;
  discountAmount: number;
  totalAmount: number;
  paidAt?: string | null;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  createdAt: string;
  updatedAt: string;
  customer?: Customer;
  items?: OrderItem[];
  discountOrders?: DiscountOrder[];
}

export interface Product {
  id: string | number;
  sku: string;
  name: string;
  slug: string;
  description?: string;
  type: ProductType;
  isActive: boolean;
  stock: number;
  basePrice?: number;
  discountedPrice?: number;
  collectionId?: string | number | null;
  collection?: { id: string | number; name: string; slug: string } | null;
  discountCampainId?: string | number | null;
}

export interface Collection {
  id: string | number;
  name: string;
  slug: string;
}

export interface Discount {
  id: string | number;
  name: string;
  code: string;
  type: DiscountType;
  value: number;
  isActive: boolean;
}

export interface ArticleTranslation {
  locale: string;
  title: string;
  summary?: string;
  content?: string;
}

export interface Article {
  id: string | number;
  slug: string;
  createdAt: string;
  // Backend has no `title`/`isPublished` fields on Article itself — the title lives
  // per-locale in `translations`, and "published" is `publishedAt != null`.
  publishedAt?: string | null;
  coverImage?: string;
  translations?: ArticleTranslation[];
  author?: { id: string | number; fullName?: string };
}

export interface Notification {
  id: string | number;
  type: NotificationType;
  title: string;
  message?: string;
  description?: string;
  isRead: boolean;
  readAt?: string | null;
  createdAt: string;
  metadata?: Record<string, unknown>;
}

export interface ChatMessage {
  id: string | number;
  chatRoomId?: string | number;
  roomId?: string | number;
  senderType?: ChatMessageSender;
  adminId?: string | number | null;
  senderId?: string | number | null;
  customerId?: string | number | null;
  content: string;
  fileUrl?: string;
  fileType?: string;
  isRead: boolean;
  createdAt: string;
}

export interface InternalChatParticipant {
  id: string | number;
  fullName?: string;
  email: string;
  role: AdminRole;
}

export interface InternalChatRoom {
  id: string | number;
  participant1Id: string | number;
  participant2Id: string | number;
  participant1?: InternalChatParticipant;
  participant2?: InternalChatParticipant;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  lastMessage?: ChatMessage;
  unreadCount?: number;
}

export interface SupportChatRoom {
  id: string | number;
  adminId?: string | number | null;
  customerId: string | number;
  customer?: Customer;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  lastMessage?: ChatMessage;
  unreadCount?: number;
}
