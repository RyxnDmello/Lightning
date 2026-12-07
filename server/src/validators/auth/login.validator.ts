import * as z from "zod";

import validator, { ValidatorContext } from "@middlewares/validator.middleware";

/**
 * Defines the validation schema for user login requests.
 *
 * Requires an email address and password with the configured format,
 * length, and character restrictions. Additional fields are rejected.
 */
const loginValidatorSchema = z.strictObject(
  {
    email: z
      .email("Email Must Be A Valid Email Address")
      .min(10, "Email Must Be A Minimum Of 10 Characters")
      .max(250, "Email Must Be A Maximum Of 250 Characters")
      .lowercase("Email Must Be Lowercase")
      .trim(),
    password: z
      .string("Password Must Be A String Or Phrase")
      .min(8, "Password Must Be A Minimum Of 8 Characters")
      .regex(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,50}$/,
        "Password Must Contain At Least 1 Lowercase, 1 Uppercase, 1 Digit, And 1 Special Character",
      )
      .max(50, "Password Must Be A Maximum Of 50 Characters")
      .trim(),
  },
  "Only Email And Password Must Be Provided",
);

/**
 * A validation middleware for user login requests.
 *
 * Validates the JSON request body against the login schema and
 * rejects requests that do not satisfy its requirements.
 *
 * @example
 * router.post("/login", loginValidator, _login);
 */
const loginValidator = validator("json", loginValidatorSchema);

/**
 * Represents the validated data required for user login.
 *
 * Inferred from the login schema to keep request data types
 * consistent with its validation rules.
 */
export type LoginValidatorSchema = z.infer<typeof loginValidatorSchema>;

/**
 * Represents the Hono request context for validated login requests.
 *
 * Preserves the inferred JSON payload type for use in controllers.
 *
 * @example
 * const login = (ctx: LoginContext) => ctx.req.valid("json");
 */
export type LoginContext = ValidatorContext<typeof loginValidator>;

export default loginValidator;
