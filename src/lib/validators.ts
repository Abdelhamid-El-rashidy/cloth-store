import { z } from "zod";
import { EGYPT_GOVERNORATES, ORDER_STATUSES, PAYMENT_CHANNELS, PAYMENT_STATUSES } from "./constants";

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
  email: z.string().trim().toLowerCase().email("Enter a valid email"),
  password: z.string().min(8, "Password must be at least 8 characters").max(200)
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email"),
  password: z.string().min(1, "Password is required")
});

export const reviewSchema = z.object({
  productId: z.string().min(1),
  rating: z.coerce.number().int().min(1).max(5),
  title: z.string().trim().max(120).optional().or(z.literal("")),
  body: z.string().trim().min(10, "Review must be at least 10 characters").max(2000)
});

export const addressSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  line1: z.string().trim().min(3).max(160),
  line2: z.string().trim().max(160).optional().or(z.literal("")),
  city: z.string().trim().min(2).max(80),
  state: z.enum(EGYPT_GOVERNORATES, { message: "Select a governorate" }),
  postalCode: z.string().trim().max(20).optional().or(z.literal("")),
  country: z.string().trim().default("Egypt"),
  phone: z
    .string()
    .trim()
    .regex(/^01[0125][0-9]{8}$/, "Enter a valid Egyptian mobile number (e.g. 01012345678)")
});

export const checkoutItemSchema = z.object({
  productId: z.string().min(1),
  quantity: z.coerce.number().int().min(1).max(99),
  size: z.string().max(20).optional().nullable(),
  color: z.string().max(40).optional().nullable()
});

export const checkoutSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email"),
  shippingAddress: addressSchema,
  items: z.array(checkoutItemSchema).min(1, "Your cart is empty"),
  paymentMethod: z.enum(PAYMENT_CHANNELS),
  paymentReference: z.string().trim().max(120).optional().or(z.literal("")),
  notes: z.string().trim().max(500).optional().or(z.literal(""))
}).superRefine((data, ctx) => {
  if (data.paymentMethod !== "COD" && !data.paymentReference?.trim()) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["paymentReference"],
      message: "Enter the transfer/reference number so we can verify your payment"
    });
  }
});

export const productSchema = z.object({
  name: z.string().trim().min(2).max(160),
  slug: z.string().trim().max(160).optional().or(z.literal("")),
  description: z.string().trim().min(10).max(5000),
  details: z.array(z.string().trim().max(300)).max(20).optional(),
  price: z.coerce.number().int().min(0),
  compareAtPrice: z.coerce.number().int().min(0).optional().nullable(),
  sku: z.string().trim().min(2).max(60),
  stock: z.coerce.number().int().min(0),
  sizes: z.array(z.string().trim().max(10)).max(20).optional(),
  colors: z
    .array(
      z.object({
        name: z.string().trim().min(1).max(40),
        hex: z.string().trim().regex(/^#[0-9a-fA-F]{6}$/, "Use a hex color like #1c1b19")
      })
    )
    .max(20)
    .optional(),
  sizeGuide: z
    .array(
      z.object({
        size: z.string().trim().min(1).max(20),
        heightMin: z.coerce.number().int().min(100).max(230).optional().nullable(),
        heightMax: z.coerce.number().int().min(100).max(230).optional().nullable(),
        weightMin: z.coerce.number().int().min(20).max(250).optional().nullable(),
        weightMax: z.coerce.number().int().min(20).max(250).optional().nullable(),
        note: z.string().trim().max(120).optional().or(z.literal(""))
      })
    )
    .max(20)
    .optional(),
  images: z.array(z.string().trim().url()).min(1, "Add at least one image").max(10),
  categoryId: z.string().min(1, "Choose a category"),
  featured: z.boolean().optional(),
  active: z.boolean().optional()
});

export const categorySchema = z.object({
  name: z.string().trim().min(2).max(80),
  description: z.string().trim().max(500).optional().or(z.literal("")),
  image: z.string().trim().max(500).optional().or(z.literal(""))
});

export const orderStatusSchema = z.object({
  status: z.enum(ORDER_STATUSES),
  paymentStatus: z.enum(PAYMENT_STATUSES).optional()
});

export const profileSchema = z.object({
  name: z.string().trim().min(2).max(80)
});
