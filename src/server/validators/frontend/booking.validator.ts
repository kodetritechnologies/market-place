import { z } from 'zod';
import { BOOKING_STATUSES, PAYMENT_TYPES } from '../../constants/roles.js';

export const createEventSchema = z.object({
  event_name: z.string().trim().min(3).max(150),
  event_type: z.string().trim().min(2).max(80),
  event_date: z.string().min(8),
  start_time: z.string().trim().default('10:00'),
  end_time: z.string().trim().default('22:00'),
  venue: z.string().trim().min(2).max(250),
  city_id: z.string().trim().optional(),
  city_name: z.string().trim().min(2).max(100).default('Indore'),
  locality: z.string().trim().max(100).optional(),
  guest_count: z.number().int().min(1).max(100000).default(100),
  budget_paise: z.number().int().min(0).default(5000000),
  description: z.string().trim().max(2000).default(''),
  requirements_summary: z.string().trim().max(1000).optional(),
  visibility: z.enum(['private', 'organization']).default('private'),
});

export const updateEventSchema = createEventSchema.partial().extend({
  status: z.enum(['planning', 'active', 'completed', 'cancelled']).optional(),
  timeline_items: z
    .array(
      z.object({
        id: z.string().trim().min(1),
        time: z.string().trim().min(1),
        title: z.string().trim().min(1),
        owner: z.string().trim().optional(),
        notes: z.string().trim().optional(),
      })
    )
    .optional(),
});

export const createEventRequirementSchema = z.object({
  category_id: z.string().trim().min(12),
  service_description: z.string().trim().min(3).max(1000),
  expected_budget_paise: z.number().int().min(0),
  required_date: z.string().min(8),
  requirements: z.string().trim().max(1000).default(''),
});

export const createEventTaskSchema = z.object({
  title: z.string().trim().min(2).max(200),
  description: z.string().trim().max(1000).optional(),
  assigned_to: z.string().trim().max(100).nullable().optional(),
  due_date: z.string().optional(),
  status: z.enum(['pending', 'in_progress', 'done']).default('pending'),
});

export const updateEventTaskSchema = createEventTaskSchema.partial();

export const createEventDocumentSchema = z.object({
  title: z.string().trim().min(2).max(150),
  file_reference: z.string().trim().min(3),
  document_type: z.string().trim().default('general'),
});

export const createLeadSchema = z.object({
  event_id: z.string().trim().min(12),
  title: z.string().trim().min(3).max(180),
  requirements: z.string().trim().min(5).max(2000),
  target_categories: z.array(z.string().trim().min(12)).min(1),
  budget_paise: z.number().int().min(0).optional(),
  share_contact_after_consent: z.boolean().default(false),
  share_exact_venue: z.boolean().default(false),
});

export const grantLeadConsentSchema = z.object({
  vendor_id: z.string().trim().min(12),
  share_exact_venue: z.boolean().default(true),
});

export const createQuotationSchema = z.object({
  lead_id: z.string().trim().min(12),
  service_id: z.string().trim().min(12).nullable().optional(),
  line_items: z
    .array(
      z.object({
        label: z.string().trim().min(2),
        description: z.string().trim().optional(),
        quantity: z.number().int().min(1),
        unit_price_paise: z.number().int().min(0),
      })
    )
    .min(1),
  inclusions: z.array(z.string().trim()).default([]),
  exclusions: z.array(z.string().trim()).default([]),
  tax_rate_bps: z.number().int().min(0).max(5000).default(1800),
  discount_paise: z.number().int().min(0).default(0),
  advance_required_paise: z.number().int().min(0),
  validity_date: z.string().min(8),
  terms: z.string().trim().min(5).max(2000),
  notes: z.string().trim().max(1000).optional(),
});

export const reviseQuotationSchema = createQuotationSchema.omit({ lead_id: true }).partial();

export const createBookingSchema = z.object({
  event_id: z.string().trim().min(12),
  vendor_id: z.string().trim().min(12),
  service_id: z.string().trim().min(12),
  package_id: z.string().trim().min(12).nullable().optional(),
  event_date: z.string().min(8),
  start_time: z.string().trim().default('10:00'),
  end_time: z.string().trim().default('22:00'),
  guest_count: z.number().int().min(1).default(100),
  venue: z.string().trim().min(2).max(250),
  event_details: z.string().trim().max(2000).default(''),
  idempotency_key: z.string().trim().max(120).optional(),
});

export const bookingActionSchema = z.object({
  reason: z.string().trim().max(500).optional(),
  checklist_item_id: z.string().trim().optional(),
  checklist_done: z.boolean().optional(),
});

export const createCalendarBlockSchema = z.object({
  vendor_id: z.string().trim().min(12).optional(),
  slot_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  status: z.enum(['unavailable', 'personal_blocked', 'available']).default('personal_blocked'),
  notes: z.string().trim().max(300).optional(),
  resource_id: z.string().trim().nullable().optional(),
});

export const initiatePaymentSchema = z.object({
  booking_id: z.string().trim().min(12).optional(),
  subscription_id: z.string().trim().min(12).optional(),
  payment_type: z.enum(PAYMENT_TYPES).default('advance'),
  amount_paise: z.number().int().min(100).optional(),
  idempotency_key: z.string().trim().min(4).max(120),
});

export const verifyPaymentSchema = z.object({
  gateway_order_id: z.string().trim().min(4),
  gateway_payment_id: z.string().trim().min(4),
  gateway_signature: z.string().trim().min(16),
});

export const createRefundSchema = z.object({
  payment_id: z.string().trim().min(12),
  refund_amount_paise: z.number().int().min(100),
  reason: z.string().trim().min(3).max(500),
});

export const bookingFilterQuerySchema = z.object({
  status: z.enum(BOOKING_STATUSES).optional(),
  event_id: z.string().trim().optional(),
  page: z.coerce.number().int().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
});
