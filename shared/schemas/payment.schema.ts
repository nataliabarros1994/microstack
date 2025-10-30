import { z } from 'zod';

/**
 * Payment Status Enum
 */
export const paymentStatusSchema = z.enum([
  'pending',
  'processing',
  'completed',
  'failed',
  'refunded',
  'cancelled',
]);

/**
 * Subscription Plan Enum
 */
export const subscriptionPlanSchema = z.enum([
  'free',
  'basic',
  'pro',
  'enterprise',
]);

/**
 * Payment Schema
 */
export const paymentSchema = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  amount: z.number().positive(),
  currency: z.string().length(3), // ISO 4217
  status: paymentStatusSchema,
  method: z.enum(['credit_card', 'debit_card', 'pix', 'boleto']),
  transactionId: z.string().optional(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

/**
 * Subscription Schema
 */
export const subscriptionSchema = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  plan: subscriptionPlanSchema,
  status: z.enum(['active', 'cancelled', 'expired', 'paused']),
  startDate: z.date(),
  endDate: z.date().optional(),
  autoRenew: z.boolean().default(true),
  createdAt: z.date(),
  updatedAt: z.date(),
});

/**
 * Create Payment Schema
 */
export const createPaymentSchema = paymentSchema.omit({
  id: true,
  status: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  paymentMethodId: z.string(),
});

/**
 * Create Subscription Schema
 */
export const createSubscriptionSchema = subscriptionSchema.omit({
  id: true,
  status: true,
  createdAt: true,
  updatedAt: true,
});

// Type exports
export type PaymentStatus = z.infer<typeof paymentStatusSchema>;
export type SubscriptionPlan = z.infer<typeof subscriptionPlanSchema>;
export type Payment = z.infer<typeof paymentSchema>;
export type Subscription = z.infer<typeof subscriptionSchema>;
export type CreatePayment = z.infer<typeof createPaymentSchema>;
export type CreateSubscription = z.infer<typeof createSubscriptionSchema>;
