import * as z from "zod";

import validator, { ValidatorContext } from "@middlewares/validator.middleware";

/**
 * Defines the validation schema for user registration requests.
 *
 * Requires a name, email address, and password with the configured
 * format, length, and character restrictions. Additional fields are rejected.
 */
const registerValidatorSchema = z.strictObject(
  {
    name: z
      .string("Name Must Be A Valid First, Middle, And Last Name")
      .trim()
      .min(4, "Name Must Be A Minimum Of 4 Characters")
      .max(100, "Name Must Be A Maximum Of 100 Characters")
      .regex(/^[A-Za-z\s]+$/, "Name Must Contain Only Letters And Spaces"),
    email: z
      .email("Email Must Be A Valid Email Address")
      .min(10, "Email Must Be A Minimum Of 10 Characters")
      .max(250, "Email Must Be A Maximum Of 250 Characters")
      .lowercase("Email Must Be Lowercase")
      .trim(),
    password: z
      .string("Password Must Be A String Or Phrase")
      .trim()
      .min(8, "Password Must Be A Minimum Of 8 Characters")
      .regex(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,50}$/,
        "Password Must Contain At Least 1 Lowercase, 1 Uppercase, 1 Digit, And 1 Special Character",
      )
      .max(50, "Password Must Be A Maximum Of 50 Characters"),
  },
  "Only Name, Email, And Password Must Be Provided",
);

/**
 * A validation middleware for user registration requests.
 *
 * Validates the JSON request body against the registration schema
 * and rejects requests that do not satisfy its requirements.
 *
 * @example
 * router.post("/register", registerValidator, _register);
 */
const registerValidator = validator("json", registerValidatorSchema);

/**
 * Represents the validated data required for user registration.
 *
 * Inferred from the registration schema to keep request data types
 * consistent with its validation rules.
 */
export type RegisterValidatorSchema = z.infer<typeof registerValidatorSchema>;

/**
 * Represents the Hono request context for validated registration requests.
 *
 * Preserves the inferred JSON payload type for use in controllers.
 *
 * @example
 * const register = (ctx: RegisterContext) => ctx.req.valid("json");
 */
export type RegisterContext = ValidatorContext<typeof registerValidator>;

export default registerValidator;
