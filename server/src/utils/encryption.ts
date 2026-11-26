import { password } from "bun";
import { createHmac, timingSafeEqual } from "crypto";

/**
 * A helper function that hashes a token using HMAC-SHA256.
 *
 * Generates a deterministic keyed digest, allowing a token to be
 * identified through a database lookup without storing its raw value.
 *
 * @param token - The raw token to hash.
 * @param secret - The secret key used to generate the digest.
 *
 * @returns The token digest as a hexadecimal string.
 *
 * @example
 * const hash = hashToken("token", "secret");
 */
export const hashToken = (token: string, secret: string): string => {
  return createHmac("sha256", secret).update(token).digest("hex");
};

/**
 * A helper function that verifies a token against an HMAC-SHA256 digest.
 *
 * Recomputes the token digest using the provided secret and performs
 * a timing-safe comparison with the stored hexadecimal digest.
 *
 * @param token - The raw token to verify.
 * @param hash - The previously generated token digest.
 * @param secret - The secret key used to generate the digest.
 *
 * @returns True if the token matches the digest, otherwise false.
 *
 * @example
 * const isValid = verifyToken("token", hash, "secret");
 */
export const verifyToken = (
  token: string,
  hash: string,
  secret: string,
): boolean => {
  if (!/^[a-f0-9]{64}$/i.test(hash)) return false;

  const tokenHash = Buffer.from(hashToken(token, secret), "hex");
  const storedHash = Buffer.from(hash, "hex");

  return timingSafeEqual(tokenHash, storedHash);
};

/**
 * A helper function that securely hashes a plaintext password.
 *
 * Uses Argon2id with the configured memory and time costs.
 * The resulting hash includes the information required for verification.
 *
 * @param plain - The plaintext password to hash.
 *
 * @returns The Argon2id password hash.
 *
 * @example
 * const plain = "my-plain-text-password";
 * const hash = await hashPassword(plain);
 */
export const hashPassword = async (plain: string) => {
  return await password.hash(plain, {
    algorithm: "argon2id",
    memoryCost: 19456,
    timeCost: 2,
  });
};

/**
 * A helper function that verifies a plaintext password against its hash.
 *
 * Uses Bun's password verification utility to compare the supplied
 * password with an existing Argon2id hash.
 *
 * @param plain - The plaintext password to verify.
 * @param encrypted - The previously generated password hash.
 *
 * @returns True if the password matches the hash, otherwise false.
 *
 * @example
 * const valid = await verifyPassword(plain, encrypted);
 *
 * if (valid) {
 *   console.log("Passwords Match");
 * }
 */
export const verifyPassword = async (plain: string, encrypted: string) => {
  return await password.verify(plain, encrypted, "argon2id");
};
