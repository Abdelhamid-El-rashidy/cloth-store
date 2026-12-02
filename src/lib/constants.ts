export const ROLES = {
  CUSTOMER: "CUSTOMER",
  ADMIN: "ADMIN"
} as const;

export type Role = keyof typeof ROLES;

export const ORDER_STATUSES = [
  "PENDING",
  "PAID",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED"
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const PAYMENT_STATUSES = ["PENDING", "PAID", "FAILED", "REFUNDED"] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  PENDING: "Pending",
  PAID: "Paid",
  PROCESSING: "Processing",
  SHIPPED: "Shipped",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled"
};

export const ORDER_STATUS_STYLES: Record<OrderStatus, string> = {
  PENDING: "bg-amber-100 text-amber-800",
  PAID: "bg-blue-100 text-blue-800",
  PROCESSING: "bg-indigo-100 text-indigo-800",
  SHIPPED: "bg-purple-100 text-purple-800",
  DELIVERED: "bg-sage-100 text-sage-800",
  CANCELLED: "bg-red-100 text-red-700"
};

export const PRODUCT_SIZES = ["XS", "S", "M", "L", "XL", "XXL"] as const;

// Pricing rules (all amounts in cents/piastres)
export const TAX_RATE = 0.14; // 14% VAT
export const FREE_SHIPPING_THRESHOLD = 250000; // EGP 2,500
export const SHIPPING_FLAT = 7500; // EGP 75
export const CURRENCY = "EGP";

// Manual payment channels (owner wallet numbers — set in .env)
export const PAYMENT_CHANNELS = ["INSTAPAY", "VODAFONE_CASH", "ETISALAT_CASH", "COD"] as const;
export type PaymentChannel = (typeof PAYMENT_CHANNELS)[number];
export const PAYMENT_CHANNEL_LABELS: Record<PaymentChannel, string> = {
  INSTAPAY: "InstaPay",
  VODAFONE_CASH: "Vodafone Cash",
  ETISALAT_CASH: "Etisalat Cash",
  COD: "Cash on Delivery"
};

export const EGYPT_GOVERNORATES = [
  "Cairo",
  "Giza",
  "Alexandria",
  "Dakahlia",
  "Sharqia",
  "Qalyubia",
  "Gharbia",
  "Monufia",
  "Beheira",
  "Kafr El Sheikh",
  "Damietta",
  "Port Said",
  "Ismailia",
  "Suez",
  "Fayoum",
  "Beni Suef",
  "Minya",
  "Assiut",
  "Sohag",
  "Qena",
  "Luxor",
  "Aswan",
  "Red Sea",
  "New Valley",
  "Matrouh",
  "North Sinai",
  "South Sinai"
] as const;

export const SORT_OPTIONS = [
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "name", label: "Name A–Z" }
] as const;

export const SESSION_COOKIE = "veclous_session";
export const SESSION_MAX_AGE = 60 * 60 * 24 * 7; // 7 days
