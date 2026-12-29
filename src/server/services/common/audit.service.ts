import { ObjectId } from 'mongodb';
import { col } from '../../models/collections.js';

export interface RecordAuditInput {
  actorId?: ObjectId | string | null;
  actorRole?: string;
  action: string;
  entityType: string;
  entityId: string;
  previousValues?: Record<string, unknown> | null;
  newValues?: Record<string, unknown> | null;
  ipAddress?: string;
}

export async function recordAuditLog(input: RecordAuditInput): Promise<void> {
  const actorObjId =
    input.actorId instanceof ObjectId
      ? input.actorId
      : input.actorId && ObjectId.isValid(input.actorId)
        ? new ObjectId(input.actorId)
        : null;

  await col('audit_logs').insertOne({
    _id: new ObjectId(),
    actor_id: actorObjId,
    actor_role: input.actorRole,
    action: input.action,
    entity_type: input.entityType,
    entity_id: input.entityId,
    previous_values: input.previousValues ?? null,
    new_values: input.newValues ?? null,
    ip_address: input.ipAddress,
    timestamp: new Date(),
  });
}
