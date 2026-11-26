import type { Context, ErrorHandler } from "hono";

import MongooseError from "@errors/MongooseError";
import ApiError, { ApiErrorResponse } from "@errors/ApiError";

/**
 * A Hono handler that processes errors during request execution.
 *
 * Handles application and Mongoose errors using their respective
 * response methods. All other errors are converted into a
 * standardized internal server error response.
 *
 * @param error - The error encountered during request execution.
 * @param ctx - The Hono request context.
 *
 * @returns A standardized API error response.
 *
 * @example
 * import onError from "@middlewares/onError.middleware";
 *
 * const app = new Hono();
 *
 * app.onError(onError);
 */
const onError: ErrorHandler = (error: Error, ctx: Context) => {
  if (error instanceof ApiError) {
    return error.toResponse(ctx);
  }

  if (error instanceof MongooseError) {
    return error.toResponse(ctx);
  }

  const { message } = error;

  return ApiErrorResponse(ctx, {
    error:
      message ?? "An Unexpected Error Has Occurred, Please Try Again Later",
    code: "INTERNAL_SERVER_ERROR",
  });
};

export default onError;
