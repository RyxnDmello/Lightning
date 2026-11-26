import * as z from "zod";

import type { Context, Env, ValidationTargets } from "hono";

import { zValidator } from "@hono/zod-validator";

import ApiError from "@errors/ApiError";

type Target = keyof ValidationTargets;

/**
 * Extracts the Hono context type from a validation middleware.
 *
 * Preserves inferred request validation types and optionally extends
 * the context with a custom Hono environment.
 *
 * @template T - The validation middleware type.
 * @template E - The optional Hono environment type.
 *
 * @example
 * type PublicContext = ValidatorContext<typeof loginValidator>;
 * type ProtectedContext = ValidatorContext<typeof loginValidator, AuthEnv>;
 */
export type ValidatorContext<T, E extends Env = {}> = T extends (
  ...args: infer Args
) => unknown
  ? Args[0] extends Context<any, infer P, infer I>
    ? Context<E, P, I>
    : never
  : never;

/**
 * Creates a type-safe Zod validation middleware for Hono.
 *
 * Validates data from the specified request target against the
 * provided schema. If validation fails, a standardized API error
 * is thrown using the first available validation issue.
 *
 * The returned middleware preserves the inferred input and
 * output types of the provided Zod schema.
 *
 * @template T - The Hono request validation target.
 * @template S - The Zod schema type.
 *
 * @param target - The request target to validate.
 * @param schema - The Zod schema used for validation.
 *
 * @returns A Hono validation middleware with inferred schema types.
 *
 * @throws An ApiError if request validation fails.
 *
 * @example
 * const schema = z.strictObject({
 *   email: z.email(),
 *   password: z.string(),
 * });
 *
 * const registerValidator = validator("json", schema);
 */
const validator = <T extends Target, S extends z.ZodType>(
  target: T,
  schema: S,
) => {
  return zValidator(target, schema, (result) => {
    if (result.success) return;

    const message =
      result.error.issues[0]?.message ??
      "Unable To Proceed Due To A Validation Error";

    throw new ApiError(message, "VALIDATION_ERROR");
  });
};

export default validator;
