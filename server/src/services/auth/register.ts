import mongoose from "mongoose";

import User from "@models/user.model";

import verificationService from "@services/verification.service";

import { RegisterValidatorSchema } from "@validators/auth/register.validator";

import { hashPassword } from "@utils/encryption";

import ApiError from "@errors/ApiError";

/**
 * A service function that handles user registration.
 *
 * Checks whether an account already exists with the provided email
 * address and securely hashes the user's password.
 *
 * Creates the user account and its associated verification record
 * within a MongoDB transaction, ensuring both operations succeed
 * or fail together.
 *
 * @param data - The validated user registration information.
 *
 * @returns The identifier of the newly registered user.
 *
 * @throws An ApiError if an account with the provided email already exists.
 * @throws An error if account creation or verification initialization fails.
 *
 * @example
 * const result = await register({
 *   name: "user",
 *   email: "user@example.com",
 *   password: "password",
 * });
 */
const register = async (data: RegisterValidatorSchema) => {
  const dbUser = await User.exists({
    email: data.email,
  });

  if (dbUser) {
    throw new ApiError(
      "User With The Given Email Address Already Exists",
      "BAD_REQUEST",
    );
  }

  const password = await hashPassword(data.password);

  const newUser = new User({
    ...data,
    password,
  });

  await mongoose.connection.transaction(async () => {
    await newUser.save();
    await verificationService.create(newUser.id);
  });

  return {
    id: newUser.id,
  };
};

export default register;
