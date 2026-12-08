import * as z from "zod";

/**
 * Defines the validation schema for global application configuration.
 *
 * Coerces the server port to a number, restricts its supported range,
 * and defaults to port 8080 when no value is provided.
 */
const globalValidatorSchema = z
  .strictObject(
    {
      PORT: z.coerce
        .number("Port Must Be A Valid Number")
        .int("Port Must Be A Valid Number")
        .min(3000, "Port Must Be Between 3000 And 9999")
        .max(9999, "Port Must Be Between 3000 And 9999")
        .default(8080),
      ENVIRONMENT: z
        .enum(["development", "production"], {
          error: "Environment Must Be Development Or Production",
        })
        .default("development"),
    },
    "Global Environment Variables Are Missing",
  )
  .transform((values) => ({
    ...values,
    PRODUCTION: values.ENVIRONMENT === "production",
  }));

/**
 * Defines the validation schema for authentication configuration.
 *
 * Validates session settings, JWT signing and refresh-token secrets,
 * token issuer and audience, and expiration durations in seconds.
 * Also requires the configured secret and identifier values to be distinct.
 */
const secretValidatorSchema = z
  .strictObject(
    {
      ACCESS_TOKEN_SECRET: z
        .string("Access Token Secret Must Be A Valid Secret")
        .min(32, "Access Token Secret Must Be At Least 32 Characters")
        .max(128, "Access Token Secret Must Be At Most 128 Characters"),
      ACCESS_TOKEN_EXPIRY: z.coerce
        .number("Access Token Expiry Must Be Set In Seconds")
        .int("Access Token Expiry Must Be An Integer")
        .min(900, "Access Token Expiry Must Be At Least 15 Minutes")
        .max(1800, "Access Token Expiry Must Be At Most 30 Minutes"),
      ACCESS_TOKEN_ISSUER: z
        .string("Access Token Issuer Must Be A Valid String")
        .trim()
        .min(1, "Access Token Issuer Is Required")
        .max(128, "Access Token Issuer Must Be At Most 128 Characters"),
      ACCESS_TOKEN_AUDIENCE: z
        .string("Access Token Audience Must Be A Valid String")
        .trim()
        .min(1, "Access Token Audience Is Required")
        .max(128, "Access Token Audience Must Be At Most 128 Characters"),
      REFRESH_TOKEN_SECRET: z
        .string("Refresh Token Secret Must Be A Valid Secret")
        .min(32, "Refresh Token Secret Must Be At Least 32 Characters")
        .max(128, "Refresh Token Secret Must Be At Most 128 Characters"),
      REFRESH_TOKEN_EXPIRY: z.coerce
        .number("Refresh Token Expiry Must Be Set In Seconds")
        .int("Refresh Token Expiry Must Be An Integer")
        .min(604800, "Refresh Token Expiry Must Be At Least 7 Days")
        .max(1209600, "Refresh Token Expiry Must Be At Most 14 Days"),
      REFRESH_TOKEN_COOKIE: z
        .string("Refresh Token Cookie Must Be A Valid String")
        .trim()
        .min(1, "Refresh Token Cookie Is Required")
        .max(128, "Refresh Token Cookie Must Be At Most 128 Characters")
        .regex(
          /^[A-Za-z0-9_.-]+$/,
          "Refresh Token Cookie Contains Invalid Characters",
        ),
      REFRESH_TOKEN_COOKIE_SECRET: z
        .string("Refresh Token Cookie Secret Must Be A Valid Secret")
        .min(32, "Refresh Token Cookie Secret Must Be At Least 32 Characters")
        .max(128, "Refresh Token Cookie Secret Must Be At Most 128 Characters"),
    },
    "Secret Environment Variables Are Missing",
  )
  .superRefine((values, ctx) => {
    const secrets: string[] = [
      values.ACCESS_TOKEN_SECRET,
      values.ACCESS_TOKEN_ISSUER,
      values.ACCESS_TOKEN_AUDIENCE,
      values.REFRESH_TOKEN_SECRET,
      values.REFRESH_TOKEN_COOKIE,
      values.REFRESH_TOKEN_COOKIE_SECRET,
    ];

    if (secrets.length !== new Set(secrets).size) {
      return ctx.addIssue({
        code: "custom",
        message: "Every Secret Must Be Unique",
      });
    }
  });

/**
 * Defines the validation schema for MongoDB configuration.
 *
 * Requires the MongoDB connection URI to be provided as a string.
 */
const mongodbValidatorSchema = z.strictObject(
  {
    MONGODB_URI: z
      .string("MongoDB URI Must Be A Valid URI")
      .trim()
      .min(1, "MongoDB URI Must Be A Valid URI"),
  },
  "MongoDB Environment Variables Are Missing",
);

/**
 * Defines the complete application environment validation schema.
 *
 * Groups global settings, authentication configuration, and MongoDB
 * settings into a single strictly validated configuration object.
 */
const envValidatorSchema = z.strictObject(
  {
    GLOBAL: globalValidatorSchema,
    SECRET: secretValidatorSchema,
    MONGODB: mongodbValidatorSchema,
  },
  "Environment Variables Are Required",
);

/**
 * A helper function that validates the application environment configuration.
 *
 * Parses the supplied variables using the combined environment schema
 * and returns the validated configuration with inferred value types.
 *
 * @param variables - The grouped environment variables to validate.
 *
 * @returns The validated application environment configuration.
 *
 * @throws A ZodError if required variables are missing or invalid.
 *
 * @example
 * const config = envValidator({
 *   GLOBAL: { ... },
 *   SECRET: { ... },
 *   MONGODB: { ... },
 * });
 */
const envValidator = (variables: Record<string, unknown>) => {
  return envValidatorSchema.parse(variables);
};

/**
 * Represents the validated application environment configuration.
 *
 * Inferred from the complete schema, including coerced numeric values
 * and defaults applied during validation.
 */
export type EnvValidatorSchema = z.infer<typeof envValidatorSchema>;

export default envValidator;
