import { createMiddleware } from "hono/factory";

import { verifyAccessToken } from "@services/session/utils/token";

import type { AuthEnv } from "@type/auth";

import ApiError from "@errors/ApiError";

/**
 * A Hono middleware that authorizes requests using an access JWT.
 *
 * Extracts the access token from the Authorization header and verifies
 * it using the configured authentication settings.
 *
 * The authenticated user's identifier is stored in the request context
 * under auth, making it accessible to subsequent middleware and handlers
 * using the scoped AuthEnv context type.
 *
 * @param ctx - The Hono request context.
 * @param next - The next middleware or handler in the request pipeline.
 *
 * @returns The result of the next middleware or handler.
 *
 * @throws An ApiError if the authorization header or token is missing,
 * invalid, or expired.
 *
 * @example
 * router.get("/protected", authorize, controller);
 */
const authorize = createMiddleware<AuthEnv>(async (ctx, next) => {
  const authorization = ctx.req.header("Authorization");

  if (!authorization) {
    throw new ApiError(
      "Authentication Required, Please Login To Continue",
      "ACCESS_TOKEN_MISSING",
    );
  }

  const match = authorization.match(/^Bearer\s+(\S+)$/i);

  if (!match?.[1]) {
    throw new ApiError(
      "Invalid Authorization, Please Provide A Valid Bearer Token",
      "ACCESS_TOKEN_INVALID",
    );
  }

  const token = match[1];

  const payload = await verifyAccessToken(token);

  ctx.set("auth", {
    uid: payload.sub,
  });

  return await next();
});

export default authorize;
