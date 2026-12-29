import { ObjectId } from 'mongodb';
import { AppError } from '../../constants/messages.js';
import { ORG_ROLES } from '../../constants/roles.js';
import { parseObjectId } from '../../helpers/objectId.helper.js';
import { hashPassword } from '../../helpers/password.helper.js';
import { uniqueSlug } from '../../helpers/slug.helper.js';
import { AuthContext } from '../../middlewares/auth.middleware.js';
import { col } from '../../models/collections.js';

export async function listUserOrganizations(auth: AuthContext) {
  const memberships = await col('organization_members').find({ user_id: auth.userId, status: 'active' }).toArray();
  const orgIds = memberships.map((m) => m.organization_id);
  const orgs = orgIds.length ? await col('organizations').find({ _id: { $in: orgIds } }).toArray() : [];
  return orgs.map((org) => ({
    ...org,
    role_name: memberships.find((m) => m.organization_id.equals(org._id))?.role_name ?? null,
  }));
}

export async function createOrganizationForUser(
  auth: AuthContext,
  input: {
    name: string;
    organization_type: 'customer_business' | 'individual_vendor' | 'vendor_company';
    address?: string;
    gstin?: string;
    business_email?: string;
    business_mobile?: string;
  }
) {
  const roleName =
    input.organization_type === 'customer_business'
      ? ORG_ROLES.CUSTOMER_OWNER
      : input.organization_type === 'individual_vendor'
        ? ORG_ROLES.INDIVIDUAL_VENDOR
        : ORG_ROLES.COMPANY_OWNER;

  const role = await col('roles').findOne({ organization_id: null, name: roleName });
  if (!role) throw AppError.badRequest('Organization owner role not configured');

  const now = new Date();
  const orgId = new ObjectId();
  const orgDoc = {
    _id: orgId,
    name: input.name,
    slug: uniqueSlug(input.name),
    organization_type: input.organization_type,
    owner_user_id: auth.userId,
    address: input.address ?? null,
    business_details: {
      gstin: input.gstin,
      business_email: input.business_email,
      business_mobile: input.business_mobile,
    },
    status: 'active' as const,
    created_at: now,
    updated_at: now,
  };

  await col('organizations').insertOne(orgDoc);
  await col('organization_members').insertOne({
    _id: new ObjectId(),
    organization_id: orgId,
    user_id: auth.userId,
    role_id: role._id,
    role_name: roleName,
    status: 'active',
    joined_at: now,
    created_at: now,
    updated_at: now,
  });

  if (input.organization_type === 'customer_business') {
    await col('customer_organizations').insertOne({
      _id: new ObjectId(),
      organization_id: orgId,
      created_by: auth.userId,
      billing_details: {
        billing_name: input.name,
        billing_address: input.address,
        gstin: input.gstin,
        billing_email: input.business_email,
      },
      status: 'active',
      created_at: now,
      updated_at: now,
    });
  }

  return orgDoc;
}

export async function listOrganizationMembers(orgId: string) {
  const orgObjId = parseObjectId(orgId, 'organizationId');
  const members = await col('organization_members').find({ organization_id: orgObjId }).toArray();
  const userIds = members.map((m) => m.user_id);
  const users = userIds.length
    ? await col('users').find({ _id: { $in: userIds } }, { projection: { password_hash: 0 } }).toArray()
    : [];

  return members.map((m) => ({
    ...m,
    user: users.find((u) => u._id.equals(m.user_id)) ?? null,
  }));
}

export async function inviteOrganizationMember(
  auth: AuthContext,
  orgId: string,
  input: {
    full_name?: string;
    email: string;
    mobile?: string;
    password?: string;
    role_name: string;
  }
) {
  const orgObjId = parseObjectId(orgId, 'organizationId');
  const roleDoc = await col('roles').findOne({ organization_id: null, name: input.role_name });
  if (!roleDoc) throw AppError.badRequest(`Role "${input.role_name}" does not exist`);

  const emailLower = input.email.trim().toLowerCase();
  let user = await col('users').findOne({ email: emailLower });
  const now = new Date();

  if (!user) {
    const userId = new ObjectId();
    const passHash = await hashPassword(input.password ?? 'Sarthak@2026');
    const mobile = input.mobile?.trim() || `+91${Math.floor(7000000000 + Math.random() * 2999999999)}`;
    await col('users').insertOne({
      _id: userId,
      full_name: input.full_name?.trim() || emailLower.split('@')[0],
      email: emailLower,
      mobile,
      password_hash: passHash,
      email_verified: true,
      mobile_verified: true,
      platform_role: 'customer',
      status: 'active',
      created_at: now,
      updated_at: now,
    });
    user = await col('users').findOne({ _id: userId });
  }
  if (!user) throw AppError.badRequest('Could not resolve member account');

  const existingMember = await col('organization_members').findOne({
    organization_id: orgObjId,
    user_id: user._id,
  });
  if (existingMember) {
    await col('organization_members').updateOne(
      { _id: existingMember._id },
      { $set: { role_id: roleDoc._id, role_name: input.role_name, status: 'active', updated_at: now } }
    );
    return col('organization_members').findOne({ _id: existingMember._id });
  }

  const memberDoc = {
    _id: new ObjectId(),
    organization_id: orgObjId,
    user_id: user._id,
    role_id: roleDoc._id,
    role_name: input.role_name,
    status: 'active' as const,
    invited_by: auth.userId,
    joined_at: now,
    created_at: now,
    updated_at: now,
  };
  await col('organization_members').insertOne(memberDoc);

  return {
    ...memberDoc,
    user: {
      _id: user._id,
      full_name: user.full_name,
      email: user.email,
      mobile: user.mobile,
    },
  };
}

export async function updateOrganizationMember(
  orgId: string,
  memberId: string,
  input: { role_name: string; status?: 'invited' | 'active' | 'suspended' | 'removed' }
) {
  const orgObjId = parseObjectId(orgId, 'organizationId');
  const memberObjId = parseObjectId(memberId, 'memberId');
  const roleDoc = await col('roles').findOne({ organization_id: null, name: input.role_name });
  if (!roleDoc) throw AppError.badRequest(`Role "${input.role_name}" not found`);

  const existing = await col('organization_members').findOne({ _id: memberObjId, organization_id: orgObjId });
  if (!existing) throw AppError.notFound('Organization member not found');

  await col('organization_members').updateOne(
    { _id: memberObjId },
    {
      $set: {
        role_id: roleDoc._id,
        role_name: input.role_name,
        ...(input.status ? { status: input.status } : {}),
        updated_at: new Date(),
      },
    }
  );
  return col('organization_members').findOne({ _id: memberObjId });
}

export async function listRbacRoles() {
  return col('roles').find({ organization_id: null }).sort({ scope: 1, name: 1 }).toArray();
}
