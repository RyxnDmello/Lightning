import type { Context } from "hono";

import type { ContentfulStatusCode } from "hono/utils/http-status";

/**
 * Represents the standardized structure of an API error response.
 *
 * Every error response contains a descriptive message and an error
 * code identifying the type of failure.
 */
export interface CustomError {
  error: string;
  code: ErrorCode;
}

/**
 * Represents error codes for common application failures.
 *
 * Includes errors related to invalid requests, missing resources,
 * conflicting operations, and unexpected server failures.
 */
export type CommonErrorCode =
  | "CONFLICT"
  | "NOT_FOUND"
  | "BAD_REQUEST"
  | "NOT_IMPLEMENTED"
  | "UNPROCESSABLE_ENTITY"
  | "INTERNAL_SERVER_ERROR";

/**
 * Represents error codes for authentication and authorization failures.
 *
 * Includes errors related to account access, credentials, authentication
 * sessions, and access or refresh token validation.
 */
export type AuthErrorCode =
  | "FORBIDDEN"
  | "UNAUTHORIZED"
  | "ACCOUNT_LOCKED"
  | "SESSION_EXPIRED"
  | "EMAIL_NOT_VERIFIED"
  | "INVALID_CREDENTIALS"
  | "ACCESS_TOKEN_MISSING"
  | "ACCESS_TOKEN_INVALID"
  | "ACCESS_TOKEN_EXPIRED"
  | "ACCESS_TOKEN_REVOKED"
  | "REFRESH_TOKEN_MISSING"
  | "REFRESH_TOKEN_INVALID"
  | "REFRESH_TOKEN_EXPIRED"
  | "REFRESH_TOKEN_REVOKED";

/**
 * Represents error codes for project management failures.
 *
 * Includes errors related to project access, conflicting operations,
 * resource limits, and project creation, update, or deletion failures.
 */
export type ProjectErrorCode =
  | "PROJECT_NOT_FOUND"
  | "PROJECT_NOT_EMPTY"
  | "PROJECT_UPDATE_FAILED"
  | "PROJECT_ACCESS_DENIED"
  | "PROJECT_LIMIT_REACHED"
  | "PROJECT_ALREADY_EXISTS"
  | "PROJECT_CREATION_FAILED"
  | "PROJECT_DELETION_FAILED";

/**
 * Represents error codes for database operation failures.
 *
 * Includes errors related to invalid data, validation, duplicate
 * records, and unexpected database server failures.
 */
export type DatabaseErrorCode =
  | "CAST_ERROR"
  | "VALIDATION_ERROR"
  | "DUPLICATE_KEY_ERROR"
  | "DATABASE_SERVER_ERROR";

/**
 * Represents all supported application error codes.
 *
 * Combines common, authentication, authorization, project,
 * and database error codes into a single type.
 */
export type ErrorCode =
  CommonErrorCode | AuthErrorCode | ProjectErrorCode | DatabaseErrorCode;

/**
 * Maps application error codes to their corresponding HTTP status codes.
 *
 * Ensures that each supported error code produces a consistent
 * HTTP status across the application.
 */
export const errorStatus: Record<ErrorCode, ContentfulStatusCode> = {
  CONFLICT: 409,
  NOT_FOUND: 404,
  BAD_REQUEST: 400,
  NOT_IMPLEMENTED: 501,
  UNPROCESSABLE_ENTITY: 422,
  INTERNAL_SERVER_ERROR: 500,

  FORBIDDEN: 403,
  UNAUTHORIZED: 401,
  ACCOUNT_LOCKED: 403,
  SESSION_EXPIRED: 401,
  EMAIL_NOT_VERIFIED: 403,
  INVALID_CREDENTIALS: 401,
  ACCESS_TOKEN_MISSING: 401,
  ACCESS_TOKEN_INVALID: 401,
  ACCESS_TOKEN_EXPIRED: 401,
  ACCESS_TOKEN_REVOKED: 401,
  REFRESH_TOKEN_MISSING: 401,
  REFRESH_TOKEN_INVALID: 401,
  REFRESH_TOKEN_EXPIRED: 401,
  REFRESH_TOKEN_REVOKED: 401,

  PROJECT_NOT_FOUND: 404,
  PROJECT_NOT_EMPTY: 409,
  PROJECT_UPDATE_FAILED: 500,
  PROJECT_ACCESS_DENIED: 403,
  PROJECT_LIMIT_REACHED: 409,
  PROJECT_ALREADY_EXISTS: 409,
  PROJECT_CREATION_FAILED: 500,
  PROJECT_DELETION_FAILED: 500,

  CAST_ERROR: 400,
  VALIDATION_ERROR: 422,
  DUPLICATE_KEY_ERROR: 409,
  DATABASE_SERVER_ERROR: 500,
};

/**
 * A helper function that checks whether an error is an ApiError instance.
 *
 * @param error - The error to check.
 *
 * @returns True if the error is an ApiError, otherwise false.
 *
 * @example
 * if (isApiError(error)) {
 *   throw error;
 * }
 */
export const isApiError = (error: unknown): error is ApiError => {
  return error instanceof ApiError;
};

/**
 * A custom error class that represents application-level API failures.
 *
 * Extends the native Error class with a standardized error code and
 * corresponding HTTP status. Provides methods to serialize the error
 * and generate a consistent HTTP JSON response.
 *
 * @example
 * throw new ApiError("Useful Message", "INTERNAL_SERVER_ERROR");
 */
export default class ApiError extends Error {
  /**
   * Represents the application error code.
   */
  public readonly code: ErrorCode;

  /**
   * Creates a new API error with a descriptive message and error code.
   *
   * @param message - A descriptive error message.
   * @param code - The application error code.
   *
   * @example
   * throw new ApiError("Resource Not Found", "NOT_FOUND");
   */
  constructor(message: string, code: ErrorCode) {
    super(message, {
      cause: message,
    });

    this.code = code;
  }

  /**
   * Returns the HTTP status code associated with the error.
   *
   * @returns The corresponding HTTP status code.
   */
  public get status(): ContentfulStatusCode {
    return errorStatus[this.code];
  }

  /**
   * Serializes the error into the standardized API error structure.
   *
   * @returns An object containing the error message and code.
   *
   * @example
   * const error = new ApiError("Resource Not Found", "NOT_FOUND");
   * const result = error.toJSON();
   */
  toJSON(): CustomError {
    return {
      error: this.message,
      code: this.code,
    };
  }

  /**
   * Converts the error into a standardized HTTP JSON response.
   *
   * Uses the error code to determine the appropriate HTTP status.
   *
   * @param ctx - The Hono request context.
   *
   * @returns A JSON response containing the error details.
   *
   * @example
   * return error.toResponse(ctx);
   */
  toResponse(ctx: Context) {
    return ApiErrorResponse(ctx, this.toJSON());
  }
}

/**
 * A helper function that creates a standardized API error response.
 *
 * Converts the provided error details into a JSON response using
 * the HTTP status associated with the supplied error code.
 *
 * @param ctx - The Hono request context.
 * @param error - The error details to include in the response.
 *
 * @returns An HTTP JSON response containing the error message and code.
 *
 * @example
 * return ApiErrorResponse(ctx, {
 *   error: "Useful Message",
 *   code: "INTERNAL_SERVER_ERROR",
 * });
 */
export const ApiErrorResponse = (ctx: Context, error: CustomError) => {
  return ctx.json(error, errorStatus[error.code]);
};
