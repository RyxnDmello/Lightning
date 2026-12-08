import { Schema, model } from "mongoose";

import { UserSchema } from "./user.model";

import { generateOTP } from "@utils/generator";

/**
 * Represents the structure of a user verification document.
 *
 * Each verification belongs to a user and contains a one-time
 * password (OTP), its expiration time, and an optional cleanup date.
 *
 * Includes automatically maintained creation and update timestamps.
 */
export interface VerificationSchema {
  _id?: string;
  id?: string;
  user: string | UserSchema;
  otp: string;
  expiresAt: Date;
  deletesAt?: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

/**
 * Defines the Mongoose schema for user verification records.
 *
 * Configures the user reference, OTP constraints, expiration
 * dates, indexes, and automatic creation and update timestamps.
 *
 * Expired documents can be automatically removed through the
 * TTL index configured on the cleanup date.
 */
const verificationSchema = new Schema<VerificationSchema>(
  {
    user: {
      type: Schema.Types.String,
      ref: "user",
      required: [true, "User ID Must Be Provided"],
      unique: true,
      index: true,
      trim: true,
    },
    otp: {
      type: Schema.Types.String,
      required: [true, "OTP Must Be Provided"],
      index: true,
      trim: true,
      minLength: [6, "OTP Must Be 6 Digits"],
      maxLength: [6, "OTP Must Be 6 Digits"],
      default: generateOTP,
    },
    expiresAt: {
      type: Schema.Types.Date,
      required: [true, "Verification Expiry Must Be Set"],
      index: true,
    },
    deletesAt: {
      type: Schema.Types.Date,
      required: false,
      expires: 0,
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

/**
 * Validates the relationship between verification expiration and cleanup.
 *
 * Ensures that the scheduled deletion date, when provided, is not
 * earlier than the verification expiration date.
 *
 * Invalidates the cleanup date if this condition is not satisfied.
 */
verificationSchema.pre("validate", function () {
  if (!this.deletesAt) return;

  if (this.deletesAt < this.expiresAt) {
    this.invalidate(
      "deletesAt",
      "A Verification Can Only Be Deleted On Or After Its Expiry",
      this.deletesAt,
    );
  }
});

/**
 * The Mongoose model used to manage user verification records.
 *
 * Provides database operations for creating, retrieving, updating,
 * and deleting verification records and their associated OTPs.
 */
const Verification = model("verification", verificationSchema);

export default Verification;
