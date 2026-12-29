import { ObjectId } from 'mongodb';
import { AppError } from '../constants/messages.js';

export function parseObjectId(id: string, fieldName = 'id'): ObjectId {
  if (!ObjectId.isValid(id)) {
    throw AppError.badRequest(`Invalid ObjectId for ${fieldName}`);
  }
  return new ObjectId(id);
}

export function tryParseObjectId(id?: string | null): ObjectId | null {
  if (!id || !ObjectId.isValid(id)) return null;
  return new ObjectId(id);
}

export function serializeDoc<T>(doc: T): T {
  return JSON.parse(
    JSON.stringify(doc, (_key, value) => {
      if (value instanceof ObjectId) return value.toHexString();
      return value;
    })
  );
}
