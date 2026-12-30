import { NextResponse } from 'next/server';
import { ZodError } from 'zod';
import { env } from '@/server/config/env';
import { connectToDatabase } from '@/server/config/database';
import { AppError } from '@/server/constants/messages';
import { ensureIndexes } from '@/server/models/indexes';
import { registerApiRoutes } from '@/server/routes/index';
import type {
  ApiReply,
  ApiRequest,
  ApiRouter,
  CookieOptions,
  MultipartFile,
  PreHandler,
  RateLimitConfig,
  RouteHandler,
  RouteOptions,
  RoutePlugin,
} from '@/server/types/http';

interface CompiledRoute {
  method: string;
  pattern: string;
  regex: RegExp;
  paramNames: string[];
  preHandlers: PreHandler[];
  handler: RouteHandler;
  rateLimit?: RateLimitConfig;
}

const routes: CompiledRoute[] = [];
let initPromise: Promise<void> | null = null;
const rateBuckets = new Map<string, number[]>();

function normalizePath(prefix: string, routePath: string): string {
  const combined = `${prefix}/${routePath}`.replace(/\/+/g, '/');
  if (combined.length > 1 && combined.endsWith('/')) return combined.slice(0, -1);
  return combined.startsWith('/') ? combined : `/${combined}`;
}

function compilePattern(pattern: string): { regex: RegExp; paramNames: string[] } {
  const paramNames: string[] = [];
  const escaped = pattern
    .replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    .replace(/:([a-zA-Z0-9_]+)/g, (_, name: string) => {
      paramNames.push(name);
      return '([^/]+)';
    });
  return {
    regex: new RegExp(`^${escaped}/?$`),
    paramNames,
  };
}

function createRouter(prefix = ''): ApiRouter {
  const add = (
    method: string,
    routePath: string,
    optsOrHandler: RouteOptions | RouteHandler,
    maybeHandler?: RouteHandler
  ) => {
    const hasOpts = typeof optsOrHandler !== 'function';
    const opts = hasOpts ? optsOrHandler : {};
    const handler = hasOpts ? maybeHandler! : optsOrHandler;
    const preHandlers = Array.isArray(opts.preHandler)
      ? opts.preHandler
      : opts.preHandler
        ? [opts.preHandler]
        : [];
    const pattern = normalizePath(prefix, routePath);
    const { regex, paramNames } = compilePattern(pattern);
    routes.push({
      method: method.toUpperCase(),
      pattern,
      regex,
      paramNames,
      preHandlers,
      handler,
      rateLimit: opts.config?.rateLimit,
    });
  };

  return {
    get: (p, a, b) => add('GET', p, a, b),
    post: (p, a, b) => add('POST', p, a, b),
    put: (p, a, b) => add('PUT', p, a, b),
    patch: (p, a, b) => add('PATCH', p, a, b),
    delete: (p, a, b) => add('DELETE', p, a, b),
    register: async (plugin: RoutePlugin, opts?: { prefix?: string }) => {
      const nextPrefix = normalizePath(prefix, opts?.prefix ?? '');
      await plugin(createRouter(nextPrefix === '/' ? '' : nextPrefix));
    },
  };
}

async function ensureReady(): Promise<void> {
  if (!initPromise) {
    initPromise = (async () => {
      await connectToDatabase();
      await ensureIndexes();
      routes.length = 0;
      const rootRouter = createRouter(env.API_PREFIX);
      await registerApiRoutes(rootRouter);
    })().catch((err) => {
      initPromise = null;
      throw err;
    });
  }
  return initPromise;
}

function parseCookies(cookieHeader?: string): Record<string, string> {
  const out: Record<string, string> = {};
  if (!cookieHeader) return out;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) out[key] = decodeURIComponent(val);
  }
  return out;
}

function serializeCookie(name: string, value: string, opts: CookieOptions = {}): string {
  const parts = [`${name}=${encodeURIComponent(value)}`];
  parts.push(`Path=${opts.path ?? '/'}`);
  if (opts.domain) parts.push(`Domain=${opts.domain}`);
  if (typeof opts.maxAge === 'number') parts.push(`Max-Age=${Math.floor(opts.maxAge)}`);
  if (opts.httpOnly) parts.push('HttpOnly');
  if (opts.secure) parts.push('Secure');
  if (opts.sameSite) {
    const s = opts.sameSite;
    parts.push(`SameSite=${s.charAt(0).toUpperCase()}${s.slice(1)}`);
  }
  return parts.join('; ');
}

function parseWindowMs(tw: string | number): number {
  if (typeof tw === 'number') return tw;
  const m = tw.trim().match(/^(\d+)\s*(ms|s|m|h|second|seconds|minute|minutes|hour|hours)?$/i);
  if (!m) return 60_000;
  const n = Number(m[1]);
  const unit = (m[2] ?? 'ms').toLowerCase();
  if (unit.startsWith('h')) return n * 3_600_000;
  if (unit === 'm' || unit.startsWith('min')) return n * 60_000;
  if (unit.startsWith('s')) return n * 1000;
  return n;
}

function checkRateLimit(key: string, cfg: RateLimitConfig): boolean {
  const now = Date.now();
  const windowMs = parseWindowMs(cfg.timeWindow);
  const timestamps = (rateBuckets.get(key) ?? []).filter((t) => now - t < windowMs);
  if (timestamps.length >= cfg.max) {
    rateBuckets.set(key, timestamps);
    return false;
  }
  timestamps.push(now);
  rateBuckets.set(key, timestamps);
  return true;
}

function applySecurityHeaders(headers: Headers): void {
  headers.set('X-Content-Type-Options', 'nosniff');
  headers.set('X-Frame-Options', 'DENY');
  headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
}

function createReply(): ApiReply {
  const reply: ApiReply = {
    statusCode: 200,
    headers: new Headers(),
    sent: false,
    payload: undefined,
    status(code: number) {
      reply.statusCode = code;
      return reply;
    },
    code(code: number) {
      reply.statusCode = code;
      return reply;
    },
    header(key: string, value: string) {
      reply.headers.set(key, value);
      return reply;
    },
    setCookie(name: string, value: string, opts?: CookieOptions) {
      reply.headers.append('Set-Cookie', serializeCookie(name, value, opts));
      return reply;
    },
    clearCookie(name: string, opts?: CookieOptions) {
      reply.headers.append(
        'Set-Cookie',
        serializeCookie(name, '', { ...opts, maxAge: 0 })
      );
      return reply;
    },
    send(data: unknown) {
      reply.sent = true;
      reply.payload = data;
      return reply;
    },
  };
  return reply;
}

function toResponse(method: string, reply: ApiReply): Response {
  applySecurityHeaders(reply.headers);

  if (method === 'HEAD' || reply.statusCode === 204 || reply.statusCode === 304) {
    return new Response(null, { status: reply.statusCode, headers: reply.headers });
  }

  if (reply.payload instanceof Uint8Array || Buffer.isBuffer(reply.payload)) {
    return new Response(new Uint8Array(reply.payload), {
      status: reply.statusCode,
      headers: reply.headers,
    });
  }

  if (typeof reply.payload === 'string' && !reply.headers.get('Content-Type')?.includes('application/json')) {
    if (!reply.headers.has('Content-Type')) reply.headers.set('Content-Type', 'text/plain; charset=utf-8');
    return new Response(reply.payload, { status: reply.statusCode, headers: reply.headers });
  }

  reply.headers.set('Content-Type', 'application/json; charset=utf-8');
  return new Response(JSON.stringify(reply.payload ?? null), {
    status: reply.statusCode,
    headers: reply.headers,
  });
}

function formatError(error: unknown): { status: number; body: Record<string, unknown> } {
  if (error instanceof AppError) {
    return {
      status: error.statusCode,
      body: {
        success: false,
        error: { code: error.code, message: error.message, details: error.details },
      },
    };
  }

  if (error instanceof ZodError) {
    return {
      status: 400,
      body: {
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'Request validation failed', details: error.flatten() },
      },
    };
  }

  const errObj = error as { statusCode?: number; code?: number; message?: string };
  if (errObj?.statusCode === 429) {
    return {
      status: 429,
      body: { success: false, error: { code: 'RATE_LIMITED', message: 'Too many requests. Please try again shortly.' } },
    };
  }
  if (errObj?.code === 11000) {
    return {
      status: 409,
      body: { success: false, error: { code: 'DUPLICATE_RESOURCE', message: 'A record with the same unique identifier already exists.' } },
    };
  }

  console.error('[API Error]', error);
  const statusCode = errObj?.statusCode ?? 500;
  return {
    status: statusCode >= 400 ? statusCode : 500,
    body: {
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: statusCode < 500 && errObj?.message ? errObj.message : 'An unexpected server error occurred',
      },
    },
  };
}

export async function handleNextApiRequest(req: Request): Promise<Response> {
  const method = req.method.toUpperCase();

  if (method === 'OPTIONS') {
    const headers = new Headers();
    applySecurityHeaders(headers);
    return new Response(null, { status: 204, headers });
  }

  try {
    await ensureReady();

    const url = new URL(req.url);
    const pathname = url.pathname.length > 1 && url.pathname.endsWith('/')
      ? url.pathname.slice(0, -1)
      : url.pathname;

    const matchMethod = method === 'HEAD' ? 'GET' : method;
    let matched: CompiledRoute | null = null;
    let params: Record<string, string> = {};

    for (const route of routes) {
      if (route.method !== matchMethod) continue;
      const m = pathname.match(route.regex);
      if (m) {
        matched = route;
        params = {};
        route.paramNames.forEach((name, idx) => {
          params[name] = decodeURIComponent(m[idx + 1] ?? '');
        });
        break;
      }
    }

    if (!matched) {
      const headers = new Headers({ 'Content-Type': 'application/json; charset=utf-8' });
      applySecurityHeaders(headers);
      return new Response(
        JSON.stringify({
          success: false,
          error: { code: 'NOT_FOUND', message: `Route ${method}:${pathname} not found` },
        }),
        { status: 404, headers }
      );
    }

    const headerMap: Record<string, string | undefined> = {};
    req.headers.forEach((v, k) => {
      headerMap[k.toLowerCase()] = v;
    });

    const ip =
      headerMap['x-forwarded-for']?.split(',')[0]?.trim() ||
      headerMap['x-real-ip'] ||
      '127.0.0.1';

    if (matched.rateLimit) {
      const allowed = checkRateLimit(`${ip}:${matched.method}:${matched.pattern}`, matched.rateLimit);
      if (!allowed) {
        const headers = new Headers({ 'Content-Type': 'application/json; charset=utf-8' });
        applySecurityHeaders(headers);
        return NextResponse.json(
          { success: false, error: { code: 'RATE_LIMITED', message: 'Too many requests. Please try again shortly.' } },
          { status: 429, headers }
        );
      }
    }

    const query: Record<string, unknown> = {};
    url.searchParams.forEach((v, k) => {
      query[k] = v;
    });

    const contentType = headerMap['content-type'] ?? '';
    let body: unknown = undefined;
    const hasBody = method !== 'GET' && method !== 'HEAD';

    if (hasBody && contentType.includes('application/json')) {
      const text = await req.text();
      if (text.trim()) body = JSON.parse(text);
    }

    const apiReq: ApiRequest = {
      method,
      url: `${url.pathname}${url.search}`,
      ip,
      headers: headerMap,
      cookies: parseCookies(headerMap.cookie),
      params,
      query,
      body,
      file: async (): Promise<MultipartFile | undefined> => {
        const form = await req.formData();
        for (const value of form.values()) {
          if (value && typeof value === 'object' && 'arrayBuffer' in value) {
            const f = value as File;
            return {
              filename: f.name || 'upload.bin',
              mimetype: f.type || 'application/octet-stream',
              toBuffer: async () => Buffer.from(await f.arrayBuffer()),
            };
          }
        }
        return undefined;
      },
    };

    const reply = createReply();

    for (const pre of matched.preHandlers) {
      await pre(apiReq, reply);
      if (reply.sent) return toResponse(method, reply);
    }

    const result = await matched.handler(apiReq, reply);
    if (!reply.sent && result !== undefined) {
      reply.send(result);
    }

    return toResponse(method, reply);
  } catch (err) {
    const formatted = formatError(err);
    const headers = new Headers({ 'Content-Type': 'application/json; charset=utf-8' });
    applySecurityHeaders(headers);
    return new Response(JSON.stringify(formatted.body), {
      status: formatted.status,
      headers,
    });
  }
}
