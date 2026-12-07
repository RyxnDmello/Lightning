import { Error, mongo } from "mongoose";

import ApiError from "@errors/ApiError";

/**
 * Represents the supported Mongoose and MongoDB error types.
 *
 * Includes Mongoose validation errors, cast errors, and
 * MongoDB server errors.
 */
export type MongooseErrorTypes =
  Error.CastError | Error.ValidationError | mongo.MongoServerError;

/**
 * A helper function that checks whether an error is a supported
 * Mongoose or MongoDB error.
 *
 * Acts as a TypeScript type guard, allowing the error to be
 * narrowed to MongooseErrorTypes after successful validation.
 *
 * @param error - The error to check.
 *
 * @returns True if the error is a supported Mongoose or MongoDB
 * error, otherwise false.
 *
 * @example
 * if (isMongooseError(error)) {
 *   throw new MongooseError(error);
 * }
 */
export const isMongooseError = (
  error: unknown,
): error is MongooseErrorTypes => {
  return Boolean(
    error instanceof Error.CastError ||
    error instanceof Error.ValidationError ||
    error instanceof mongo.MongoServerError,
  );
};

/**
 * A custom error class that represents Mongoose and MongoDB failures.
 *
 * Extends the ApiError class and converts supported database errors
 * into standardized API errors with descriptive messages and
 * corresponding error codes.
 *
 * @example
 * throw new MongooseError(error as MongooseErrorTypes);
 */
export default class MongooseError extends ApiError {
  /**
   * Creates a standardized API error from a Mongoose or MongoDB error.
   *
   * Maps validation, casting, duplicate key, and database server
   * errors to their corresponding application error codes.
   *
   * @param error - The original Mongoose or MongoDB error.
   *
   * @example
   * if (isMongooseError(error)) {
   *   throw new MongooseError(error);
   * }
   */
  constructor(error: MongooseErrorTypes) {
    if (error instanceof Error.ValidationError) {
      const instance = Object.values(error.errors)[0];

      if (instance) {
        super(instance.message, "VALIDATION_ERROR");
        return;
      }

      super("An Unexpected Validation Error Has Occurred", "VALIDATION_ERROR");
      return;
    }

    if (error instanceof Error.CastError) {
      super("A Field Has Been Assigned An Invalid Value", "CAST_ERROR");
      return;
    }

    if (error instanceof mongo.MongoServerError && error.code === 11000) {
      super("A Duplicate Field Has Been Detected", "DUPLICATE_KEY_ERROR");
      return;
    }

    if (error instanceof mongo.MongoServerError) {
      super(
        "An Internal Database Server Error Has Occurred",
        "DATABASE_SERVER_ERROR",
      );

      return;
    }

    super(
      "An Unexpected Database Server Error Has Occurred",
      "DATABASE_SERVER_ERROR",
    );
  }
}
