import User from "@models/user.model";

import verificationService from "@services/verification.service";

import ApiError from "@errors/ApiError";

/**
 * A service function that handles user verification code resending.
 *
 * Retrieves the user using the provided identifier and ensures
 * that their account has not already been verified.
 *
 * Delegates verification record creation or renewal to the
 * verification service, which manages the OTP and expiration dates.
 *
 * @param uid - The ID of the user requesting a new verification code.
 *
 * @returns The identifier of the user requesting verification.
 *
 * @throws An ApiError if the user does not exist or is already verified.
 * @throws An error if verification record creation or renewal fails.
 *
 * @example
 * const result = await resend("uid");
 */
const resend = async (uid: string) => {
  const dbUser = await User.findById(uid, {
    _id: 0,
    verified: 1,
  }).lean({
    versionKey: false,
  });

  if (!dbUser) {
    throw new ApiError(
      "User Not Found, Please Login Or Create An Account",
      "BAD_REQUEST",
    );
  }

  if (dbUser.verified) {
    throw new ApiError(
      "User Already Verified, Please Login To Your Account",
      "BAD_REQUEST",
    );
  }

  await verificationService.create(uid);

  return {
    id: uid,
  };
};

export default resend;
