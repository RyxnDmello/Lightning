import type { Context } from "hono";

import type { ProtectedContext } from "@type/auth";

import authService from "@services/auth.service";

import type { LoginContext } from "@validators/auth/login.validator";
import type { VerifyContext } from "@validators/auth/verify.validator";
import type { RegisterContext } from "@validators/auth/register.validator";

import { getCookie, setCookie } from "@utils/cookie";

import { ApiErrorResponse } from "@errors/ApiError";

import env from "@constants/environment";

const { REFRESH_TOKEN_COOKIE, REFRESH_TOKEN_EXPIRY } = env.SECRET;

/**
 * A controller function that retrieves the authenticated user's information.
 *
 * Retrieves the authenticated user's identifier from the protected request
 * context and delegates the operation to the corresponding authentication
 * service.
 *
 * The authorization middleware must execute before this controller.
 *
 * @param ctx - The authenticated Hono request context.
 *
 * @returns The authenticated user's account information.
 *
 * @example
 * app.get("/auth", authorize, _auth);
 */
export const _auth = async (ctx: ProtectedContext) => {
  const { uid } = ctx.get("auth");

  const result = await authService.auth(uid);

  return ctx.json(result, 200);
};

/**
 * A controller function that handles user login.
 *
 * Retrieves the validated login credentials and delegates authentication
 * to the corresponding service. If a refresh token is returned, it is
 * stored in a signed cookie using the configured cookie name and expiry.
 *
 * @param ctx - The Hono request context containing validated login data.
 *
 * @returns The login result without exposing the refresh token
 * in the response body.
 *
 * @example
 * app.post("/login", loginValidator, _login);
 */
export const _login = async (ctx: LoginContext) => {
  const data = ctx.req.valid("json");

  const { refreshToken, ...result } = await authService.login(data);

  if (refreshToken) {
    await setCookie(
      ctx,
      REFRESH_TOKEN_COOKIE,
      refreshToken,
      REFRESH_TOKEN_EXPIRY,
    );
  }

  return ctx.json(result, 200);
};

/**
 * A controller function that handles user registration.
 *
 * Retrieves the validated registration data and delegates account
 * creation to the corresponding authentication service.
 *
 * @param ctx - The Hono request context containing validated registration data.
 *
 * @returns The identifier of the newly registered user.
 *
 * @example
 * app.post("/register", registerValidator, _register);
 */
export const _register = async (ctx: RegisterContext) => {
  const data = ctx.req.valid("json");

  const result = await authService.register(data);

  return ctx.json(result, 201);
};

/**
 * A controller function that verifies a user's account using an OTP.
 *
 * Retrieves the user identifier from the route parameters and the
 * validated verification data from the request body.
 *
 * On successful verification, the generated refresh token is stored
 * in a signed cookie using the configured session expiration.
 *
 * @param ctx - The Hono request context containing validated verification data.
 *
 * @returns The verification result without exposing the refresh token
 * in the response body, or an error response if the user ID is missing.
 *
 * @example
 * app.post("/verify/:id", verifyValidator, _verify);
 */
export const _verify = async (ctx: VerifyContext) => {
  const uid = ctx.req.param("id");

  if (!uid) {
    return ApiErrorResponse(ctx, {
      error: "User ID Must Be Provided",
      code: "BAD_REQUEST",
    });
  }

  const data = ctx.req.valid("json");

  const { refreshToken, ...result } = await authService.verify(uid, data);

  await setCookie(
    ctx,
    REFRESH_TOKEN_COOKIE,
    refreshToken,
    REFRESH_TOKEN_EXPIRY,
  );

  return ctx.json(result, 200);
};

/**
 * A controller function that handles verification code resending.
 *
 * Retrieves the user identifier from the route parameters and delegates
 * the operation to the corresponding authentication service.
 *
 * The service creates or updates the associated verification record
 * and renews its expiration dates.
 *
 * @param ctx - The Hono request context.
 *
 * @returns The resend operation result or an error response
 * if the user identifier is missing.
 *
 * @example
 * app.post("/verify/:id/resend", _resend);
 */
export const _resend = async (ctx: Context) => {
  const uid = ctx.req.param("id");

  if (!uid) {
    return ApiErrorResponse(ctx, {
      error: "User ID Must Be Provided",
      code: "BAD_REQUEST",
    });
  }

  const result = await authService.resend(uid);

  return ctx.json(result, 200);
};

/**
 * A controller function that refreshes an authentication session.
 *
 * Retrieves the refresh token from the signed refresh token cookie and
 * delegates token validation and rotation to the authentication service.
 *
 * The newly generated refresh token replaces the existing cookie
 * using the configured refresh token expiration.
 *
 * @param ctx - The Hono request context.
 *
 * @returns The refreshed authentication result without exposing
 * the new refresh token in the response body.
 *
 * @throws An ApiError if the refresh token is missing, invalid, or expired.
 *
 * @example
 * app.post("/refresh", _refresh);
 */
export const _refresh = async (ctx: Context) => {
  const token = await getCookie(ctx, REFRESH_TOKEN_COOKIE);

  const { refreshToken, ...result } = await authService.refresh(token);

  await setCookie(
    ctx,
    REFRESH_TOKEN_COOKIE,
    refreshToken,
    REFRESH_TOKEN_EXPIRY,
  );

  return ctx.json(result, 200);
};
