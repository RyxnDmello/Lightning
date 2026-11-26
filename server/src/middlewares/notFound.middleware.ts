import type { Context, NotFoundHandler } from "hono";

import { ApiErrorResponse } from "@errors/ApiError";

/**
 * A Hono handler that returns a standardized error response
 * when no registered route matches the incoming request.
 *
 * @param ctx - The Hono request context.
 *
 * @returns An API error response indicating that the resource was not found.
 *
 * @example
 * import notFound from "@middlewares/notFound.middleware";
 *
 * const app = new Hono();
 *
 * app.notFound(notFound);
 */
const notFound: NotFoundHandler = (ctx: Context) => {
  return ApiErrorResponse(ctx, {
    error: "The Service Requested Does Not Exist",
    code: "NOT_FOUND",
  });
};

export default notFound;
