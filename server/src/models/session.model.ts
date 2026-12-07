import { Schema, model } from "mongoose";

import { UserSchema } from "./user.model";

/**
 * Represents the structure of an authentication session document.
 *
 * Each session belongs to a user and stores a hashed refresh token,
 * its expiration time, and an optional database cleanup time.
 *
 * The session remains associated with the same user throughout
 * refresh token rotation.
 */
export interface SessionSchema {
  id?: string;
  _id?: string;
  user: string | UserSchema;
  token: string;
  expiresAt: Date;
  deletesAt: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

/**
 * Defines the Mongoose schema for authentication sessions.
 *
 * Configures the user reference, refresh token hash, expiration
 * dates, indexes, and automatic creation and update timestamps.
 *
 * Expired documents can be automatically removed through the
 * TTL index configured on the cleanup date.
 */
const sessionSchema = new Schema<SessionSchema>(
  {
    user: {
      type: Schema.Types.String,
      ref: "user",
      required: [true, "User ID Must Be Provided"],
      index: true,
      trim: true,
    },
    token: {
      type: Schema.Types.String,
      required: [true, "Token Must Be Provided"],
      unique: [true, "Token Must Be Unique"],
      index: true,
      trim: true,
    },
    expiresAt: {
      type: Schema.Types.Date,
      required: [true, "Session Expiry Must Be Set"],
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
 * Validates the relationship between session expiration and cleanup.
 *
 * Ensures that the scheduled deletion date, when provided, is not
 * earlier than the session expiration date.
 *
 * Invalidates the cleanup date if this condition is not satisfied.
 */
sessionSchema.pre("validate", function () {
  if (!this.deletesAt) return;

  if (this.deletesAt < this.expiresAt) {
    this.invalidate(
      "deletesAt",
      "A Session Can Only Be Deleted On Or After Its Expiry",
      this.deletesAt,
    );
  }
});

/**
 * The Mongoose model used to manage authentication sessions.
 *
 * Provides database operations for creating, retrieving, updating,
 * and deleting user sessions and their associated refresh tokens.
 */
const Session = model("session", sessionSchema);

export default Session;
