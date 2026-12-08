import { Schema, model } from "mongoose";

import type { UserSchema } from "./user.model";

/**
 * Represents the structure of a project document.
 *
 * Each project belongs to a user and contains a name,
 * optional description, Markdown documentation, and tags.
 */
export interface ProjectSchema {
  _id?: string;
  id?: string;
  owner: string | UserSchema;
  name: string;
  description: string | null;
  documentation: string | null;
  tags: string[];
  createdAt?: Date;
  updatedAt?: Date;
}

/**
 * Defines the Mongoose schema for projects.
 *
 * Configures ownership, project metadata, field validation,
 * and automatic creation and update timestamps.
 */
const projectSchema = new Schema<ProjectSchema>(
  {
    owner: {
      type: Schema.Types.String,
      ref: "user",
      required: [true, "Owner ID Must Be Provided"],
      index: true,
      trim: true,
    },
    name: {
      type: Schema.Types.String,
      required: [true, "Name Must Be Provided"],
      trim: true,
      minLength: [1, "Name Must Be A Minimum Of 1 Character"],
      maxLength: [100, "Name Must Be A Maximum Of 100 Characters"],
      match: [/^[A-Za-z\s]+$/, "Name Must Contain Only Letters And Spaces"],
    },
    description: {
      type: Schema.Types.String,
      required: false,
      trim: true,
      minLength: [1, "Description Must Be A Minimum Of 1 Character"],
      maxLength: [250, "Description Must Be A Maximum Of 250 Characters"],
      default: null,
    },
    documentation: {
      type: Schema.Types.String,
      required: false,
      minLength: [1, "Documentation Must Be A Minimum Of 1 Character"],
      maxLength: [50000, "Documentation Must Be At Most 50000 Characters"],
      default: null,
    },
    tags: {
      type: [
        {
          type: Schema.Types.String,
          required: [true, "Tag Must Be Provided"],
          trim: true,
          lowercase: true,
          minLength: [1, "Tag Must Be A Minimum Of 1 Character"],
          maxLength: [25, "Tag Must Be A Maximum Of 25 Characters"],
          match: [
            /^[A-Za-z0-9]+$/,
            "Tag Must Contain Only Letters And Numbers",
          ],
        },
      ],
      required: false,
      validate: {
        validator: (value: string[] | null) => {
          if (!value) {
            return true;
          }

          if (!Array.isArray(value)) {
            return false;
          }

          if (value.length !== new Set(value).size) {
            return false;
          }

          return value.length <= 5;
        },
        message: "Project Tags Must Be Unique And Cannot Exceed 5",
      },
      default: [],
    },
  },
  {
    timestamps: true,
  },
);

/**
 * The Mongoose model used to manage projects.
 *
 * Provides database operations for creating, retrieving,
 * updating, and deleting user-owned projects.
 */
const Project = model("project", projectSchema);

export default Project;
