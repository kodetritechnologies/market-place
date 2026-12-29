import { ObjectId } from 'mongodb';
import { AppError } from '../../constants/messages.js';
import { parseObjectId, tryParseObjectId } from '../../helpers/objectId.helper.js';
import { AuthContext } from '../../middlewares/auth.middleware.js';
import { col } from '../../models/collections.js';
import { getCurrentUserProfile } from './auth.service.js';

export async function updateUserProfile(
  auth: AuthContext,
  input: {
    full_name?: string;
    mobile?: string;
    default_city_id?: string | null;
    preferred_categories?: string[];
    budget_tier?: string;
    marketing_whatsapp?: boolean;
  }
) {
  const now = new Date();
  const userUpdates: Record<string, unknown> = { updated_at: now };
  if (input.full_name) userUpdates.full_name = input.full_name.trim();
  if (input.mobile) userUpdates.mobile = input.mobile.trim();
  if (input.marketing_whatsapp !== undefined) {
    userUpdates['privacy_consent.marketing_whatsapp'] = input.marketing_whatsapp;
  }

  await col('users').updateOne({ _id: auth.userId }, { $set: userUpdates });

  const cpUpdates: Record<string, unknown> = { updated_at: now };
  if (input.default_city_id !== undefined) {
    cpUpdates.default_city_id = tryParseObjectId(input.default_city_id);
  }
  if (input.preferred_categories) {
    cpUpdates['preferences.preferred_categories'] = input.preferred_categories;
  }
  if (input.budget_tier !== undefined) {
    cpUpdates['preferences.budget_tier'] = input.budget_tier;
  }
  await col('customer_profiles').updateOne({ user_id: auth.userId }, { $set: cpUpdates });

  return getCurrentUserProfile(auth);
}

export async function getUserFavorites(auth: AuthContext) {
  const saved = await col('saved_vendors').find({ user_id: auth.userId }).sort({ created_at: -1 }).toArray();
  const vendorIds = saved.map((s) => s.vendor_id);
  const vendors = vendorIds.length
    ? await col('vendor_profiles')
        .find({ _id: { $in: vendorIds }, verification_status: 'approved', status: 'active' })
        .toArray()
    : [];
  return { items: vendors };
}

export async function toggleUserFavorite(auth: AuthContext, vendorId: string) {
  const vendorObjId = parseObjectId(vendorId, 'vendorId');
  const vendor = await col('vendor_profiles').findOne({ _id: vendorObjId });
  if (!vendor) throw AppError.notFound('Vendor not found');

  const existing = await col('saved_vendors').findOne({ user_id: auth.userId, vendor_id: vendorObjId });
  if (existing) {
    await col('saved_vendors').deleteOne({ _id: existing._id });
    return { saved: false, vendor_id: vendorObjId.toHexString() };
  }

  await col('saved_vendors').insertOne({
    _id: new ObjectId(),
    user_id: auth.userId,
    vendor_id: vendorObjId,
    created_at: new Date(),
  });
  return { saved: true, vendor_id: vendorObjId.toHexString() };
}
