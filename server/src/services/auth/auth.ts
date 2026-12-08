import User from "@models/user.model";

import ApiError from "@errors/ApiError";

/**
 * A service function that retrieves the authenticated user's information.
 *
 * Finds the user using the provided identifier and returns their basic
 * account details, including name, email, and verification status.
 *
 * @param uid - The ID of the authenticated user.
 *
 * @returns The user's identifier and account information.
 *
 * @throws An ApiError if the user does not exist.
 *
 * @example
 * const user = await auth("uid");
 */
const auth = async (uid: string) => {
  const dbUser = await User.findById(uid, {
    _id: 0,
    verified: 1,
    name: 1,
    email: 1,
  }).lean({
    versionKey: false,
  });

  if (!dbUser) {
    throw new ApiError(
      "User Not Found, Please Login Or Create An Account",
      "BAD_REQUEST",
    );
  }

  if (!dbUser.verified) {
    throw new ApiError(
      "User Has Not Been Verified, Please Verify Before Proceeding",
      "EMAIL_NOT_VERIFIED",
    );
  }

  const { name, email } = dbUser;

  return {
    id: uid,
    name,
    email,
  };
};

export default auth;
