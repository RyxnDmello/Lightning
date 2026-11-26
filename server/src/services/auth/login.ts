import User from "@models/user.model";

import sessionService from "@services/session.service";
import verificationService from "@services/verification.service";

import { LoginValidatorSchema } from "@validators/auth/login.validator";

import { verifyPassword } from "@utils/encryption";

import ApiError from "@errors/ApiError";

/**
 * A service function that handles user login.
 *
 * Retrieves the user using the provided email address and validates
 * their password before checking the account's verification status.
 *
 * For unverified users, creates or updates the associated verification
 * record and requires account verification before authentication.
 *
 * For verified users, creates a new authentication session and
 * generates the corresponding access and refresh tokens.
 *
 * @param data - The validated user login credentials.
 *
 * @returns The user identifier if account verification is required,
 * or the authenticated user's details and generated tokens.
 *
 * @throws An ApiError if the user does not exist or the password is invalid.
 * @throws An error if verification initialization or session creation fails.
 *
 * @example
 * const result = await login({
 *   email: "user@example.com",
 *   password: "password",
 * });
 */
const login = async (data: LoginValidatorSchema) => {
  const dbUser = await User.findOne(
    {
      email: data.email,
    },
    {
      _id: 1,
      verified: 1,
      name: 1,
      email: 1,
      password: 1,
    },
  ).lean({
    versionKey: false,
  });

  if (!dbUser) {
    throw new ApiError(
      "User With The Given Email Address Not Found",
      "BAD_REQUEST",
    );
  }

  const valid = await verifyPassword(data.password, dbUser.password);

  if (!valid) {
    throw new ApiError("Invalid Password, Please Try Again", "BAD_REQUEST");
  }

  if (!dbUser.verified) {
    await verificationService.create(dbUser._id);

    return {
      id: dbUser._id,
    };
  }

  const { accessToken, refreshToken } = await sessionService.create(dbUser._id);

  const { _id, name, email } = dbUser;

  return {
    id: _id,
    name,
    email,
    accessToken,
    refreshToken,
  };
};

export default login;
