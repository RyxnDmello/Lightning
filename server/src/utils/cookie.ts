import { Context } from "hono";
import { CookieOptions } from "hono/utils/cookie";
import { setSignedCookie, getSignedCookie, deleteCookie } from "hono/cookie";

import env from "@constants/environment";

import ApiError from "@errors/ApiError";

const { PRODUCTION } = env.GLOBAL;
const { REFRESH_TOKEN_COOKIE_SECRET } = env.SECRET;

const COOKIE_OPTIONS: CookieOptions = {
  path: "/",
  httpOnly: true,
  sameSite: "Strict",
  secure: PRODUCTION,
  maxAge: 60 * 60 * 24 * 7,
};

/**
 * A helper function that creates a signed cookie using the configured secret.
 *
 * Signs the cookie to protect its integrity and applies HttpOnly, Strict
 * SameSite, and Secure attributes when running in production.
 *
 * The cookie lifetime is specified in seconds and defaults to 10,080 seconds.
 *
 * @param ctx - The Hono request context.
 * @param name - The name of the cookie.
 * @param value - The value to store in the cookie.
 * @param expiry - The cookie lifetime in seconds. Defaults to 10,080.
 *
 * @example
 * await setCookie(ctx, "token", token, 60 * 60 * 24 * 7);
 */
export const setCookie = async (
  ctx: Context,
  name: string,
  value: string,
  expiry: number = 60 * 60 * 24 * 7,
) => {
  await setSignedCookie(ctx, name, value, REFRESH_TOKEN_COOKIE_SECRET, {
    ...COOKIE_OPTIONS,
    maxAge: expiry,
  });
};

/**
 * A helper function that retrieves and verifies a signed cookie.
 *
 * Verifies the cookie signature using the configured secret and returns
 * the original value when the cookie exists and its signature is valid.
 *
 * @param ctx - The Hono request context.
 * @param name - The name of the cookie.
 *
 * @returns The verified cookie value as a string.
 *
 * @throws An ApiError if the cookie is missing, empty, or invalid.
 *
 * @example
 * const token = await getCookie(ctx, "token");
 */
export const getCookie = async (ctx: Context, name: string) => {
  const data = await getSignedCookie(ctx, REFRESH_TOKEN_COOKIE_SECRET, name);

  if (data === undefined || !data) {
    throw new ApiError("Cookie Has Not Been Set", "BAD_REQUEST");
  }

  return data;
};

/**
 * A helper function that removes a cookie from the client.
 *
 * Deletes the specified cookie using the same path configured
 * when the cookie was created.
 *
 * @param ctx - The Hono request context.
 * @param name - The name of the cookie to remove.
 *
 * @example
 * await removeCookie(ctx, "token");
 */
export const removeCookie = async (ctx: Context, name: string) => {
  deleteCookie(ctx, name, {
    path: "/",
  });
};
