import Session from "@models/session.model";

import { getDate } from "@utils/date";
import { hashToken } from "@utils/encryption";
import { createAccessToken, createRefreshToken } from "./utils/token";

import env from "@constants/environment";

const { REFRESH_TOKEN_SECRET, REFRESH_TOKEN_EXPIRY } = env.SECRET;

/**
 * A service function that creates a new authentication session.
 *
 * Generates a secure refresh token and stores its hash in a new
 * session document with the configured expiration and cleanup dates.
 *
 * Creates a signed access JWT associated with the new session
 * and saves the session document to the database.
 *
 * @param uid - The ID of the user creating the session.
 *
 * @returns The generated access and refresh tokens.
 *
 * @throws An error if token generation or session creation fails.
 *
 * @example
 * const { accessToken, refreshToken } = await create("uid");
 */
const create = async (uid: string) => {
  const refreshToken = createRefreshToken();

  const newSession = new Session({
    user: uid,
    token: hashToken(refreshToken, REFRESH_TOKEN_SECRET),
    expiresAt: getDate(REFRESH_TOKEN_EXPIRY / 60),
    deletesAt: getDate(REFRESH_TOKEN_EXPIRY / 60 + 30),
  });

  const accessToken = await createAccessToken(uid, newSession.id);

  await newSession.save();

  return {
    accessToken,
    refreshToken,
  };
};

export default create;
