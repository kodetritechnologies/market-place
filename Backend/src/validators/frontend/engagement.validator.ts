import { z } from 'zod';

export const createConversationSchema = z.object({
  vendor_id: z.string().trim().min(12).optional(),
  customer_user_id: z.string().trim().min(12).optional(),
  event_id: z.string().trim().min(12).optional(),
  booking_id: z.string().trim().min(12).optional(),
  quotation_id: z.string().trim().min(12).optional(),
  lead_id: z.string().trim().min(12).optional(),
  initial_message: z.string().trim().min(1).max(2000).optional(),
});

export const sendMessageSchema = z.object({
  content: z.string().trim().min(1).max(4000),
  message_type: z.enum(['text', 'attachment']).default('text'),
  attachment_references: z
    .array(
      z.object({
        name: z.string().trim().min(1),
        url: z.string().trim().min(1),
        mime_type: z.string().trim().optional(),
      })
    )
    .default([]),
});

export const createReviewSchema = z.object({
  booking_id: z.string().trim().min(12),
  rating: z.number().int().min(1).max(5),
  category_ratings: z.object({
    service_quality: z.number().int().min(1).max(5),
    professionalism: z.number().int().min(1).max(5),
    communication: z.number().int().min(1).max(5),
    timeliness: z.number().int().min(1).max(5),
  }),
  comment: z.string().trim().min(5).max(2000),
  images: z.array(z.string().trim()).default([]),
});

export const reviewResponseSchema = z.object({
  vendor_response: z.string().trim().min(3).max(1500),
});

export const reportReviewSchema = z.object({
  reported_reason: z.string().trim().min(5).max(500),
});

export const createDisputeSchema = z.object({
  booking_id: z.string().trim().min(12),
  category: z.string().trim().min(2).max(100),
  reason: z.string().trim().min(5).max(2000),
  evidence: z.array(z.string().trim()).default([]),
});

export const createSupportTicketSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  email: z.string().trim().email().optional(),
  subject: z.string().trim().min(3).max(200),
  category: z.string().trim().min(2).max(80),
  description: z.string().trim().min(5).max(3000),
});

export const createVendorCustomerSchema = z.object({
  name: z.string().trim().min(2).max(150),
  email: z.string().trim().email().optional(),
  phone: z.string().trim().max(20).optional(),
  city: z.string().trim().max(100).optional(),
  notes: z.string().trim().max(1000).default(''),
  follow_up_date: z.string().optional(),
  tags: z.array(z.string().trim()).default([]),
});

export const createVendorResourceSchema = z.object({
  resource_name: z.string().trim().min(2).max(150),
  resource_type: z.enum(['team', 'equipment', 'venue_hall', 'vehicle']),
  capacity: z.number().int().min(1).max(10000).default(1),
});

export const assignStaffSchema = z.object({
  booking_id: z.string().trim().min(12),
  staff_user_id: z.string().trim().min(12),
  assignment_role: z.string().trim().min(2).max(100),
  notes: z.string().trim().max(500).optional(),
});

export const createBookingTaskSchema = z.object({
  booking_id: z.string().trim().min(12),
  title: z.string().trim().min(2).max(200),
  description: z.string().trim().max(1000).optional(),
  assigned_to: z.string().trim().min(12).nullable().optional(),
  due_at: z.string().optional(),
});

export const updateBookingTaskStatusSchema = z.object({
  status: z.enum(['pending', 'in_progress', 'completed']),
});

export const activateSubscriptionSchema = z.object({
  plan_code: z.string().trim().min(2),
  billing_period: z.enum(['monthly', 'annual']).optional(),
});
