export const MESSAGES = {
  AUTH_REQUIRED: 'Authentication token missing or invalid',
  ADMIN_REQUIRED: 'Administrative access required',
  FORBIDDEN: 'You do not have permission to perform this action',
  NOT_FOUND: 'Requested resource not found',
  VALIDATION_FAILED: 'Request validation failed',
  RATE_LIMITED: 'Too many requests. Please try again shortly.',
  INVALID_CREDENTIALS: 'Invalid credentials or suspended account',
  DUPLICATE_ACCOUNT: 'An account with this email or mobile number already exists',
  DOUBLE_BOOKING_LOCKED: 'This vendor date is already reserved or blocked',
} as const;

export class AppError extends Error {
  public readonly statusCode: number;
  public readonly code: string;
  public readonly details?: unknown;

  constructor(statusCode: number, code: string, message: string, details?: unknown) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }

  static badRequest(message: string, details?: unknown, code = 'BAD_REQUEST') {
    return new AppError(400, code, message, details);
  }

  static unauthorized(message: string = MESSAGES.AUTH_REQUIRED, code = 'UNAUTHORIZED') {
    return new AppError(401, code, message);
  }

  static forbidden(message: string = MESSAGES.FORBIDDEN, code = 'FORBIDDEN') {
    return new AppError(403, code, message);
  }

  static notFound(message: string = MESSAGES.NOT_FOUND, code = 'NOT_FOUND') {
    return new AppError(404, code, message);
  }

  static conflict(message: string, details?: unknown, code = 'CONFLICT') {
    return new AppError(409, code, message, details);
  }

  static tooManyRequests(message: string = MESSAGES.RATE_LIMITED, code = 'RATE_LIMITED') {
    return new AppError(429, code, message);
  }
}
