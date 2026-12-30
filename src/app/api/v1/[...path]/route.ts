import { handleNextApiRequest } from '@/lib/server/nextApi';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  return handleNextApiRequest(req);
}
export async function POST(req: Request) {
  return handleNextApiRequest(req);
}
export async function PUT(req: Request) {
  return handleNextApiRequest(req);
}
export async function PATCH(req: Request) {
  return handleNextApiRequest(req);
}
export async function DELETE(req: Request) {
  return handleNextApiRequest(req);
}
export async function OPTIONS(req: Request) {
  return handleNextApiRequest(req);
}
export async function HEAD(req: Request) {
  return handleNextApiRequest(req);
}
