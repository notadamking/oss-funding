import { Data } from "effect";

/**
 * Base class for application errors.
 * All custom errors should extend this.
 */
export class AppError extends Data.TaggedError("AppError")<{
  message: string;
  cause?: unknown;
}> {}

/**
 * Authentication errors
 */
export class AuthenticationError extends Data.TaggedError("AuthenticationError")<{
  message: string;
  cause?: unknown;
}> {}

/**
 * Authorization errors (user doesn't have permission)
 */
export class AuthorizationError extends Data.TaggedError("AuthorizationError")<{
  message: string;
  resource?: string;
  action?: string;
}> {}

/**
 * Validation errors for user input
 */
export class ValidationError extends Data.TaggedError("ValidationError")<{
  message: string;
  field?: string;
  value?: unknown;
}> {}

/**
 * Not found errors
 */
export class NotFoundError extends Data.TaggedError("NotFoundError")<{
  message: string;
  resource: string;
  id?: string;
}> {}

/**
 * External service errors (GitHub, Stripe, etc.)
 */
export class ExternalServiceError extends Data.TaggedError("ExternalServiceError")<{
  message: string;
  service: string;
  cause?: unknown;
}> {}

/**
 * Database errors
 */
export class DatabaseError extends Data.TaggedError("DatabaseError")<{
  message: string;
  operation?: string;
  cause?: unknown;
}> {}
