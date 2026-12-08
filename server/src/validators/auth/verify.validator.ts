import * as z from "zod";

import validator, { ValidatorContext } from "@middlewares/validator.middleware";

/**
 * Defines the validation schema for account verification requests.
 *
 * Requires an OTP containing exactly six numeric digits and
 * rejects additional fields in the JSON request body.
 */
const verifyValidatorSchema = z.strictObject(
  {
    otp: z
      .string("OTP Must Be A 6 Digit String")
      .trim()
      .min(6, "OTP Must Be 6 Digits")
      .max(6, "OTP Must Be 6 Digits")
      .regex(/^\d{6}$/, "OTP Must Be 6 Digits"),
  },
  "Only OTP Must Be Provided",
);

/**
 * A validation middleware for account verification requests.
 *
 * Validates the JSON request body against the verification schema
 * and rejects requests containing an invalid OTP format.
 *
 * @example
 * router.post("/verify/:id", verifyValidator, _verify);
 */
const verifyValidator = validator("json", verifyValidatorSchema);

/**
 * Represents the validated OTP payload used for account verification.
 *
 * Inferred from the verification schema to reflect its validation rules.
 */
export type VerifyValidatorSchema = z.infer<typeof verifyValidatorSchema>;

/**
 * Represents the Hono request context for account verification requests.
 *
 * Preserves the inferred JSON payload type for use in controllers.
 *
 * @example
 * const verify = (ctx: VerifyContext) => ctx.req.valid("json");
 */
export type VerifyContext = ValidatorContext<typeof verifyValidator>;

export default verifyValidator;
