import fs from 'node:fs/promises';
import path from 'node:path';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const isServerless = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);
const PUBLIC_UPLOAD_DIR = isServerless
  ? '/tmp/AAYOJAN-uploads/public'
  : path.resolve(process.cwd(), 'uploads/public');

const MIME_BY_EXT: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.mp4': 'video/mp4',
  '.pdf': 'application/pdf',
};

export async function GET(
  _req: Request,
  context: { params: Promise<{ path: string[] }> }
) {
  const { path: segments } = await context.params;
  if (!segments || segments.length === 0) {
    return new Response('Not found', { status: 404 });
  }

  const safeTarget = path.resolve(PUBLIC_UPLOAD_DIR, ...segments);
  const rootPrefix = PUBLIC_UPLOAD_DIR.endsWith(path.sep) ? PUBLIC_UPLOAD_DIR : `${PUBLIC_UPLOAD_DIR}${path.sep}`;
  if (!safeTarget.startsWith(rootPrefix)) {
    return new Response('Forbidden', { status: 403 });
  }

  try {
    const data = await fs.readFile(safeTarget);
    const ext = path.extname(safeTarget).toLowerCase();
    const contentType = MIME_BY_EXT[ext] ?? 'application/octet-stream';
    return new Response(new Uint8Array(data), {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=31536000, immutable',
        'Cross-Origin-Resource-Policy': 'cross-origin',
      },
    });
  } catch {
    return new Response('Not found', { status: 404 });
  }
}
