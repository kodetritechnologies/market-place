import path from 'node:path';
import { pathToFileURL } from 'node:url';

type InjectResult = {
  statusCode: number;
  headers: Record<string, string | string[] | undefined>;
  rawPayload: Buffer;
};

type FastifyLike = {
  ready: () => Promise<unknown>;
  inject: (opts: {
    method: string;
    url: string;
    headers: Record<string, string>;
    payload?: Buffer;
  }) => Promise<InjectResult>;
};

let appPromise: Promise<FastifyLike> | null = null;
let indexesEnsured = false;

async function dynamicImportFromBackend<T = any>(relativeDistPath: string): Promise<T> {
  const candidates = [
    path.resolve(process.cwd(), '../Backend/dist', relativeDistPath),
    path.resolve(process.cwd(), 'Backend/dist', relativeDistPath),
  ];

  let lastErr: unknown;
  for (const candidate of candidates) {
    try {
      const fileUrl = pathToFileURL(candidate).href;
      return (await import(/* webpackIgnore: true */ fileUrl)) as T;
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr;
}

async function getFastifyApp(): Promise<FastifyLike> {
  if (!appPromise) {
    appPromise = (async () => {
      const [{ connectToDatabase }, { ensureIndexes }, { buildApp }] = await Promise.all([
        dynamicImportFromBackend<{ connectToDatabase: () => Promise<unknown> }>('config/database.js'),
        dynamicImportFromBackend<{ ensureIndexes: () => Promise<unknown> }>('models/indexes.js'),
        dynamicImportFromBackend<{ buildApp: (opts?: { logger?: boolean }) => Promise<FastifyLike> }>('app.js'),
      ]);

      await connectToDatabase();
      if (!indexesEnsured) {
        await ensureIndexes();
        indexesEnsured = true;
      }

      const app = await buildApp({ logger: false });
      await app.ready();
      return app;
    })().catch((err) => {
      appPromise = null;
      throw err;
    });
  }

  return appPromise;
}

export async function forwardToFastify(req: Request): Promise<Response> {
  try {
    const app = await getFastifyApp();
    const incomingUrl = new URL(req.url);
    const targetUrl = `${incomingUrl.pathname}${incomingUrl.search}`;

    const headers: Record<string, string> = {};
    req.headers.forEach((value, key) => {
      const lower = key.toLowerCase();
      if (lower === 'host' || lower === 'connection' || lower === 'content-length') return;
      headers[lower] = value;
    });

    const method = req.method.toUpperCase();
    const hasBody = method !== 'GET' && method !== 'HEAD';
    const payload = hasBody ? Buffer.from(await req.arrayBuffer()) : undefined;

    const result = await app.inject({
      method,
      url: targetUrl,
      headers,
      payload,
    });

    const responseHeaders = new Headers();
    for (const [key, value] of Object.entries(result.headers)) {
      if (value === undefined) continue;
      const lower = key.toLowerCase();
      if (lower === 'content-length' || lower === 'transfer-encoding') continue;
      if (Array.isArray(value)) {
        for (const v of value) responseHeaders.append(key, v);
      } else {
        responseHeaders.set(key, String(value));
      }
    }

    const body =
      method === 'HEAD' || result.statusCode === 204 || result.statusCode === 304
        ? null
        : new Uint8Array(result.rawPayload);

    return new Response(body, {
      status: result.statusCode,
      headers: responseHeaders,
    });
  } catch (err) {
    console.error('[API Bridge Error]', err);
    return Response.json(
      {
        success: false,
        error: {
          code: 'INTERNAL_SERVER_ERROR',
          message: err instanceof Error ? err.message : 'Unexpected server error',
        },
      },
      { status: 500 }
    );
  }
}
