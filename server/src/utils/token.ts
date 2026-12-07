import { sign, verify } from "hono/jwt";
import { SignatureAlgorithm } from "hono/utils/jwt/jwa";

import { generateUUID } from "@utils/generator";

/**
 * The signing algorithm used to create and verify JWTs.
 *
 * Uses HS512, an HMAC-based JWT signature algorithm.
 */
export const ALGORITHM: SignatureAlgorithm = "HS512";

/**
 * Represents the required claims of a signed JWT.
 *
 * The subject (`sub`) identifies the user, the session identifier (`sid`)
 * identifies the authentication session, and the token identifier (`jti`)
 * identifies an individual JWT issued within that session.
 *
 * The issued-at (`iat`) and expiration (`exp`) claims are absolute
 * Unix timestamps in seconds. The issuer (`iss`) and audience (`aud`)
 * identify the token's origin and intended recipient.
 */
export type TokenPayload = {
  jti: string;
  sid: string;
  sub: string;
  iat: number;
  exp: number;
  iss: string;
  aud: string;
};

/**
 * Represents the payload required to create a signed JWT.
 *
 * Excludes the token identifier (`jti`) and issued-at time (`iat`),
 * which are generated automatically. When signing, `exp` specifies
 * the token lifetime in seconds rather than an absolute timestamp.
 */
export type SignPayload = Omit<TokenPayload, "jti" | "iat">;

/**
 * Creates and signs a JWT using the provided payload and secret.
 *
 * Generates a unique token identifier (`jti`) and current issued-at
 * time (`iat`). The supplied expiration (`exp`) is treated as a lifetime
 * in seconds and converted to an absolute Unix timestamp before signing.
 *
 * The provided session identifier (`sid`) is preserved in the JWT.
 *
 * @param payload - The JWT claims, including the expiration duration in seconds.
 * @param secret - The secret key used to sign the token.
 *
 * @returns The signed JWT and its unique token identifier (`jti`).
 *
 * @throws An error if the expiration duration is not in the future
 * or token signing fails.
 *
 * @example
 * const payload: SignPayload = {
 *   sid: "sid",
 *   sub: "uid",
 *   iss: "server",
 *   aud: "client",
 *   exp: 15 * 60,
 * };
 *
 * const { jti, token } = await createToken(payload, "secret");
 */
export const createToken = async (payload: SignPayload, secret: string) => {
  const jti = generateUUID();

  const iat = Math.floor(Date.now() / 1000);
  const exp = iat + payload.exp;

  if (exp <= iat) {
    throw new Error("Token Expiration Must Be Set In The Future");
  }

  const token = await sign(
    {
      ...payload,
      jti,
      iat,
      exp,
    },
    secret,
    ALGORITHM,
  );

  return {
    jti,
    token,
  };
};

/**
 * Verifies a signed JWT using the provided secret, issuer, and audience.
 *
 * Verifies the token's signature and applicable time-based claims
 * using the configured algorithm, then checks that the issuer (`iss`)
 * and audience (`aud`) match the expected values.
 *
 * @param token - The JWT to verify.
 * @param secret - The secret key used to verify the signature.
 * @param issuer - The expected issuer of the token.
 * @param audience - The expected audience of the token.
 *
 * @returns The verified JWT payload, or null if the issuer or audience does not match.
 *
 * @throws An error if the token is malformed, expired, or fails verification.
 *
 * @example
 * const payload = await verifyToken(
 *   "token",
 *   "secret",
 *   "server",
 *   "client",
 * );
 *
 * if (payload) {
 *   console.log("Token Verified:", payload.sub);
 * }
 */
export const verifyToken = async (
  token: string,
  secret: string,
  issuer: string,
  audience: string,
) => {
  const payload = await verify(token, secret, ALGORITHM);

  if (payload.iss === issuer && payload.aud === audience) {
    return payload as TokenPayload;
  }

  return null;
};
