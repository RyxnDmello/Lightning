import mongoose from "mongoose";

import User, { UserSchema } from "@models/user.model";
import Verification from "@models/verification.model";

import sessionService from "@services/session.service";

import { VerifyValidatorSchema } from "@validators/auth/verify.validator";

import ApiError from "@errors/ApiError";

/**
 * A service function that verifies a user's account using an OTP.
 *
 * Retrieves the user's verification record and validates the
 * associated account, verification status, OTP, and expiration.
 *
 * Upon successful validation, marks the user as verified, removes
 * the verification record, and creates a new authentication session.
 * These operations are executed within a MongoDB transaction.
 *
 * @param uid - The ID of the user to verify.
 * @param data - The validated OTP verification data.
 *
 * @returns The verified user's identifier, account details,
 * and generated access and refresh tokens.
 *
 * @throws An ApiError if the user or verification record does not exist,
 * the account is already verified, the OTP is invalid or expired,
 * or verification fails.
 *
 * @example
 * const result = await verify("uid", {
 *   otp: "123456",
 * });
 */
const verify = async (uid: string, data: VerifyValidatorSchema) => {
  const dbVerification = await Verification.findOne(
    {
      user: uid,
    },
    {
      _id: 1,
      user: 1,
      otp: 1,
      expiresAt: 1,
    },
  )
    .populate("user", {
      _id: 0,
      verified: 1,
      name: 1,
      email: 1,
    })
    .lean({
      versionKey: false,
    });

  if (!dbVerification) {
    throw new ApiError(
      "Please Login, Create An Account, Or Request For A Verification Code",
      "BAD_REQUEST",
    );
  }

  const dbUser = dbVerification.user as Pick<
    UserSchema,
    "verified" | "name" | "email"
  > | null;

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

  if (dbVerification.expiresAt < new Date()) {
    throw new ApiError(
      "Your Verification Code Has Expired, Please Request A New One",
      "BAD_REQUEST",
    );
  }

  if (dbVerification.otp !== data.otp) {
    throw new ApiError(
      "The Verification Code Is Invalid, Please Try Again",
      "BAD_REQUEST",
    );
  }

  const { accessToken, refreshToken } = await mongoose.connection.transaction(
    async () => {
      const updateResult = await User.updateOne(
        {
          _id: uid,
        },
        {
          $set: {
            verified: true,
          },
        },
        {
          runValidators: true,
        },
      );

      if (!updateResult.acknowledged || updateResult.modifiedCount !== 1) {
        throw new ApiError(
          "Unable To Verify Your Account, Please Try Again Later",
          "INTERNAL_SERVER_ERROR",
        );
      }

      const deleteResult = await Verification.deleteOne({
        _id: dbVerification._id,
      });

      if (!deleteResult.acknowledged || deleteResult.deletedCount !== 1) {
        throw new ApiError(
          "Unable To Complete Account Verification, Please Try Again Later",
          "INTERNAL_SERVER_ERROR",
        );
      }

      return await sessionService.create(uid);
    },
  );

  const { name, email } = dbUser;

  return {
    id: uid,
    name,
    email,
    accessToken,
    refreshToken,
  };
};

export default verify;
