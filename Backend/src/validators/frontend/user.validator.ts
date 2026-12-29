import { z } from 'zod';
import { ORG_ROLES } from '../../constants/roles.js';

export const updateProfileSchema = z.object({
  full_name: z.string().trim().min(2).max(120).optional(),
  mobile: z.string().trim().min(8).max(16).optional(),
  default_city_id: z.string().trim().nullable().optional(),
  preferred_categories: z.array(z.string().trim()).optional(),
  budget_tier: z.string().trim().optional(),
  marketing_whatsapp: z.boolean().optional(),
});

export const createOrganizationSchema = z.object({
  name: z.string().trim().min(2).max(150),
  organization_type: z.enum(['customer_business', 'individual_vendor', 'vendor_company']),
  address: z.string().trim().max(300).optional(),
  gstin: z.string().trim().max(30).optional(),
  business_email: z.string().trim().email().optional(),
  business_mobile: z.string().trim().max(20).optional(),
});

export const inviteOrgMemberSchema = z.object({
  full_name: z.string().trim().min(2).max(120).optional(),
  email: z.string().trim().email(),
  mobile: z.string().trim().min(8).max(16).optional(),
  password: z.string().min(6).max(100).optional(),
  role_name: z.enum([
    ORG_ROLES.CUSTOMER_OWNER,
    ORG_ROLES.CUSTOMER_MEMBER,
    ORG_ROLES.VENDOR_MANAGER,
    ORG_ROLES.VENDOR_STAFF,
  ]),
});

export const updateMemberRoleSchema = z.object({
  role_name: z.enum([
    ORG_ROLES.CUSTOMER_OWNER,
    ORG_ROLES.CUSTOMER_MEMBER,
    ORG_ROLES.VENDOR_MANAGER,
    ORG_ROLES.VENDOR_STAFF,
  ]),
  status: z.enum(['invited', 'active', 'suspended', 'removed']).optional(),
});
