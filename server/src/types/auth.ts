import type { Context } from "hono";

/**
 * Represents the Hono environment for authenticated requests.
 *
 * Defines the authenticated user's data stored in the request
 * context after successful access token verification.
 */
export type AuthEnv = {
  Variables: {
    auth: {
      uid: string;
    };
  };
};

/**
 * Represents the Hono context for authenticated requests.
 *
 * Provides type-safe access to the authenticated user's data
 * without requiring a request validation middleware.
 *
 * @example
 * const { uid } = ctx.get("auth");
 */
export type ProtectedContext = Context<AuthEnv>;
