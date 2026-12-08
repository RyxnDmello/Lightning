import * as z from "zod";

import { AuthEnv } from "@type/auth";

import validator, {
  type ValidatorContext,
} from "@middlewares/validator.middleware";

/**
 * Defines the validation schema for project tags.
 *
 * Normalizes tags and restricts them to alphanumeric characters.
 */
const tagValidatorSchema = z
  .string("Tag Must Be A Valid Name")
  .trim()
  .toLowerCase()
  .min(1, "Tag Must Be A Minimum Of 1 Character")
  .max(25, "Tag Must Be A Maximum Of 25 Characters")
  .regex(/^[A-Za-z0-9]+$/, "Tag Must Contain Only Letters And Numbers");

/**
 * Defines the validation schema for project creation requests.
 *
 * Validates the project name, optional description, Markdown
 * documentation, and up to five unique alphanumeric tags.
 * Additional fields are rejected.
 */
const createProjectValidatorSchema = z.strictObject(
  {
    name: z
      .string("Name Must Be A Valid Project Name")
      .trim()
      .min(1, "Name Must Be A Minimum Of 1 Character")
      .max(100, "Name Must Be A Maximum Of 100 Characters")
      .regex(/^[A-Za-z\s]+$/, "Name Must Contain Only Letters And Spaces"),
    description: z
      .string("Description Must Be A Valid Project Description")
      .trim()
      .min(1, "Description Must Be A Minimum Of 1 Character")
      .max(250, "Description Must Be A Maximum Of 250 Characters")
      .optional(),
    documentation: z
      .string("Documentation Must Be Valid Markdown")
      .trim()
      .min(1, "Documentation Must Be A Minimum Of 1 Character")
      .max(50000, "Documentation Must Be A Maximum Of 50000 Characters")
      .optional(),
    tags: z
      .array(tagValidatorSchema)
      .max(5, "Tags Must Be Unique And Cannot Exceed 5")
      .refine(
        (tags) => tags.length === new Set(tags).size,
        "Tags Must Be Unique And Cannot Exceed 5",
      )
      .default([]),
  },
  "Only Name, Description, Documentation, And Tags Are Allowed",
);

/**
 * A validation middleware for project creation requests.
 *
 * Validates the JSON request body against the project creation
 * schema and rejects requests containing invalid data.
 *
 * @example
 * router.post("/", createProjectValidator, _create);
 */
const createProjectValidator = validator("json", createProjectValidatorSchema);

/**
 * Represents the validated data required for project creation.
 *
 * Inferred from the project creation schema to ensure
 * consistent request data types.
 */
export type CreateProjectValidatorSchema = z.infer<
  typeof createProjectValidatorSchema
>;

/**
 * Represents the Hono request context for validated project creation requests.
 *
 * Preserves the inferred JSON payload and authenticated
 * user context for use in controllers.
 *
 * @example
 * const create = (ctx: CreateProjectContext) => ctx.req.valid("json");
 */
export type CreateProjectContext = ValidatorContext<
  typeof createProjectValidator,
  AuthEnv
>;

export default createProjectValidator;
