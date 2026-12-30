import type {
  BookingDoc,
  ConversationDoc,
  EventDoc,
  OrganizationMemberDoc,
  VendorProfileDoc,
} from '../models/types.js';
import type { AuthContext } from '../middlewares/auth.middleware.js';

export interface CookieOptions {
  path?: string;
  httpOnly?: boolean;
  sameSite?: 'lax' | 'strict' | 'none';
  secure?: boolean;
  maxAge?: number;
  domain?: string;
}

export interface MultipartFile {
  filename: string;
  mimetype: string;
  toBuffer: () => Promise<Buffer>;
}

export interface UploadedFilePayload {
  originalName: string;
  mimeType: string;
  buffer: Buffer;
}

export interface ApiRequest {
  method: string;
  url: string;
  ip: string;
  headers: Record<string, string | undefined>;
  cookies: Record<string, string>;
  params: Record<string, string>;
  query: Record<string, unknown>;
  body: unknown;
  file: () => Promise<MultipartFile | undefined>;
  auth?: AuthContext;
  validatedBody?: unknown;
  validatedQuery?: unknown;
  validatedParams?: unknown;
  vendorContext?: VendorProfileDoc;
  vendorMembership?: OrganizationMemberDoc | null;
  eventContext?: EventDoc;
  bookingContext?: BookingDoc;
  conversationContext?: ConversationDoc;
  uploadedFile?: UploadedFilePayload;
}

export interface ApiReply {
  statusCode: number;
  headers: Headers;
  sent: boolean;
  payload: unknown;
  status: (code: number) => ApiReply;
  code: (code: number) => ApiReply;
  header: (key: string, value: string) => ApiReply;
  setCookie: (name: string, value: string, opts?: CookieOptions) => ApiReply;
  clearCookie: (name: string, opts?: CookieOptions) => ApiReply;
  send: (data: unknown) => ApiReply;
}

export type PreHandler = (request: ApiRequest, reply: ApiReply) => Promise<unknown> | unknown;
export type RouteHandler = (request: ApiRequest, reply: ApiReply) => Promise<unknown> | unknown;

export interface RateLimitConfig {
  max: number;
  timeWindow: string | number;
}

export interface RouteOptions {
  preHandler?: PreHandler | PreHandler[];
  config?: {
    rateLimit?: RateLimitConfig;
  };
}

export type RoutePlugin = (router: ApiRouter) => Promise<void> | void;

export interface ApiRouter {
  get: (path: string, optsOrHandler: RouteOptions | RouteHandler, maybeHandler?: RouteHandler) => void;
  post: (path: string, optsOrHandler: RouteOptions | RouteHandler, maybeHandler?: RouteHandler) => void;
  put: (path: string, optsOrHandler: RouteOptions | RouteHandler, maybeHandler?: RouteHandler) => void;
  patch: (path: string, optsOrHandler: RouteOptions | RouteHandler, maybeHandler?: RouteHandler) => void;
  delete: (path: string, optsOrHandler: RouteOptions | RouteHandler, maybeHandler?: RouteHandler) => void;
  register: (plugin: RoutePlugin, opts?: { prefix?: string }) => Promise<void>;
}
