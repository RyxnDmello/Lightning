import Session from "@models/session.model";
import type { UserSchema } from "@models/user.model";

import { getDate } from "@utils/date";
import { hashToken } from "@utils/encryption";
import { createAccessToken, createRefreshToken } from "./utils/token";

import ApiError from "@errors/ApiError";

import env from "@constants/environment";

const { REFRESH_TOKEN_SECRET, REFRESH_TOKEN_EXPIRY } = env.SECRET;

/**
 * A service function that refreshes an existing authentication session.
 *
 * Hashes the provided refresh token and retrieves the associated
 * unexpired session and user information from the database.
 *
 * Generates a new access and refresh token pair while preserving
 * the existing session identifier. The refresh token is rotated
 * through an atomic conditional update to prevent concurrent reuse.
 *
 * The session expiration and cleanup dates are renewed upon
 * successful rotation.
 *
 * @param token - The raw refresh token to validate and rotate.
 *
 * @returns The authenticated user's details and newly generated
 * access and refresh tokens.
 *
 * @throws An ApiError if the refresh token is invalid, expired,
 * or the associated session is no longer valid.
 * @throws An ApiError if the session update is not acknowledged.
 *
 * @example
 * const result = await refresh("token");
 */
const refresh = async (token: string) => {
  const tokenHash = hashToken(token, REFRESH_TOKEN_SECRET);

  const dbSession = await Session.findOne(
    {
      token: tokenHash,
      expiresAt: {
        $gt: new Date(),
      },
    },
    {
      _id: 1,
      user: 1,
    },
  )
    .populate("user", {
      _id: 1,
      name: 1,
      email: 1,
    })
    .lean({
      versionKey: false,
    });

  if (!dbSession) {
    throw new ApiError(
      "Your Session Is Invalid Or Has Expired, Please Login Again",
      "REFRESH_TOKEN_INVALID",
    );
  }

  const dbUser = dbSession.user as Pick<
    UserSchema,
    "_id" | "name" | "email"
  > | null;

  if (!dbUser) {
    throw new ApiError(
      "Your Session Is No Longer Valid, Please Login Again",
      "REFRESH_TOKEN_INVALID",
    );
  }

  const refreshToken = createRefreshToken();

  const accessToken = await createAccessToken(dbUser._id!, dbSession._id);

  const result = await Session.updateOne(
    {
      _id: dbSession._id,
      token: tokenHash,
      expiresAt: {
        $gt: new Date(),
      },
    },
    {
      $set: {
        token: hashToken(refreshToken, REFRESH_TOKEN_SECRET),
        expiresAt: getDate(REFRESH_TOKEN_EXPIRY / 60),
        deletesAt: getDate(REFRESH_TOKEN_EXPIRY / 60 + 30),
      },
    },
    {
      runValidators: true,
    },
  );

  if (!result.acknowledged) {
    throw new ApiError(
      "Unable To Refresh Your Session, Please Try Again Later",
      "DATABASE_SERVER_ERROR",
    );
  }

  if (result.matchedCount !== 1) {
    throw new ApiError(
      "Your Session Is No Longer Valid, Please Login Again",
      "REFRESH_TOKEN_INVALID",
    );
  }

  const { _id, name, email } = dbUser;

  return {
    id: _id!,
    name,
    email,
    accessToken,
    refreshToken,
  };
};

export default refresh;
