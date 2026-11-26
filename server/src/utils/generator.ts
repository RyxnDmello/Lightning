import { randomBytes, randomUUID } from "crypto";

/**
 * A helper function that generates a random six-digit OTP.
 *
 * Generates a numeric code between 100000 and 999999 using Math.random().
 *
 * @returns The generated six-digit OTP as a string.
 *
 * @example
 * const otp = generateOTP();
 */
export const generateOTP = () => {
  const otp = Math.floor(100000 + Math.random() * 900000);
  return otp.toString();
};

/**
 * A helper function that generates a cryptographically random identifier.
 *
 * Generates a UUID v4 and removes its hyphens by default. Hyphens
 * can optionally be preserved in the returned identifier.
 *
 * @param hyphenated - Whether to preserve hyphens. Defaults to false.
 *
 * @returns A UUID v4 string with or without hyphens.
 *
 * @example
 * const id = generateUUID();
 * const formattedID = generateUUID(true);
 */
export const generateUUID = (hyphenated: boolean = false): string => {
  const UUID = randomUUID();
  return hyphenated ? UUID : UUID.replace(/-/g, "");
};

/**
 * A helper function that generates a cryptographically secure random string.
 *
 * Generates the specified number of random bytes and encodes them
 * as a Base64URL string. The size defaults to 32 bytes.
 *
 * @param size - The number of random bytes to generate. Defaults to 32.
 *
 * @returns A cryptographically random Base64URL string.
 *
 * @throws An error if the size is outside the 32–128 byte range
 * or is not a valid byte count.
 *
 * @example
 * const value = generateBytes();
 * const larger = generateBytes(64);
 */
export const generateBytes = (size: number = 32): string => {
  if (size < 32 || size > 128) {
    throw new Error("Size Must Be Between 32 And 128 Bytes");
  }

  return randomBytes(size).toString("base64url");
};
