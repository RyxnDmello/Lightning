import { ZodError } from "zod";

import envValidator, {
  type EnvValidatorSchema,
} from "@validators/constants/env.validator";

const _ = process.env;

/**
 * The validated application environment configuration.
 *
 * Environment variables are grouped and validated against the
 * configured schema during application initialization.
 *
 * If validation fails, the error is logged and the application
 * process terminates with a non-zero exit code.
 */
let env: EnvValidatorSchema;

try {
  env = envValidator({
    GLOBAL: {
      PORT: _.PORT,
      ENVIRONMENT: _.NODE_ENV,
    },
    SECRET: {
      ACCESS_TOKEN_SECRET: _.ACCESS_TOKEN_SECRET,
      ACCESS_TOKEN_EXPIRY: _.ACCESS_TOKEN_EXPIRY,
      ACCESS_TOKEN_ISSUER: _.ACCESS_TOKEN_ISSUER,
      ACCESS_TOKEN_AUDIENCE: _.ACCESS_TOKEN_AUDIENCE,
      REFRESH_TOKEN_SECRET: _.REFRESH_TOKEN_SECRET,
      REFRESH_TOKEN_EXPIRY: _.REFRESH_TOKEN_EXPIRY,
      REFRESH_TOKEN_COOKIE: _.REFRESH_TOKEN_COOKIE,
      REFRESH_TOKEN_COOKIE_SECRET: _.REFRESH_TOKEN_COOKIE_SECRET,
    },
    MONGODB: {
      MONGODB_URI: _.MONGODB_URI,
    },
  });
} catch (error) {
  if (error instanceof ZodError) {
    console.error("\n", error.issues[0]?.message, "\n");
    process.exit(1);
  }

  console.error(error);
  process.exit(1);
}

export default env;
