import { forwardToFastify } from '@/lib/server/backendBridge';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  return forwardToFastify(req);
}
