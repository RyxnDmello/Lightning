import Verification from "@models/verification.model";

import { getDate } from "@utils/date";
import { generateOTP } from "@utils/generator";

import ApiError from "@errors/ApiError";

/**
 * A service function that creates or updates a user verification record.
 *
 * Creates a new verification record if none exists for the user, or
 * updates the OTP, expiry and cleanup dates of an existing record.
 *
 * @param uid - The ID of the user requiring verification.
 *
 * @returns A success response confirming that the verification record
 * was successfully created or updated.
 *
 * @throws An ApiError if the database operation is not acknowledged
 * or no document is inserted or modified.
 *
 * @example
 * await create("uid");
 */
const create = async (uid: string) => {
  const result = await Verification.updateOne(
    {
      user: uid,
    },
    {
      $set: {
        user: uid,
        otp: generateOTP(),
        expiresAt: getDate(15),
        deletesAt: getDate(30),
      },
    },
    {
      upsert: true,
      runValidators: true,
    },
  );

  if (!result.acknowledged) {
    throw new ApiError(
      "Unable To Create A Verification Code, Please Try Again Later",
      "INTERNAL_SERVER_ERROR",
    );
  }

  if (result.matchedCount !== 1 && result.upsertedCount !== 1) {
    throw new ApiError(
      "Unable To Create A Verification Code, Please Try Again Later",
      "INTERNAL_SERVER_ERROR",
    );
  }

  return {
    success: true,
  };
};

export default create;
