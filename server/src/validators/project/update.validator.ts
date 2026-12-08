import * as z from "zod";

import type { AuthEnv } from "@type/auth";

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
 * Defines the validation schema for project update requests.
 *
 * Validates optional project properties, allowing descriptions
 * and documentation to be cleared using null. Requires at least
 * one property to be provided and rejects additional fields.
 */
const updateProjectValidatorSchema = z
  .strictObject(
    {
      name: z
        .string("Name Must Be A Valid Project Name")
        .trim()
        .min(1, "Name Must Be A Minimum Of 1 Character")
        .max(100, "Name Must Be A Maximum Of 100 Characters")
        .regex(/^[A-Za-z\s]+$/, "Name Must Contain Only Letters And Spaces")
        .optional(),
      description: z
        .string("Description Must Be A Valid Project Description")
        .trim()
        .min(1, "Description Must Be A Minimum Of 1 Character")
        .max(250, "Description Must Be A Maximum Of 250 Characters")
        .nullish(),
      documentation: z
        .string("Documentation Must Be Valid Markdown")
        .trim()
        .min(1, "Documentation Must Be A Minimum Of 1 Character")
        .max(50000, "Documentation Must Be A Maximum Of 50000 Characters")
        .nullish(),
      tags: z
        .array(tagValidatorSchema)
        .max(5, "Tags Must Be Unique And Cannot Exceed 5")
        .refine(
          (tags) => tags.length === new Set(tags).size,
          "Tags Must Be Unique And Cannot Exceed 5",
        )
        .optional(),
    },
    "Only Name, Description, Documentation, And Tags Are Allowed",
  )
  .refine(
    (values) => Object.keys(values).length > 0,
    "At Least One Project Property Must Be Provided For An Update",
  );

/**
 * A validation middleware for project update requests.
 *
 * Validates the JSON request body against the project update
 * schema and rejects requests containing invalid data.
 *
 * @example
 * router.patch("/:id", updateProjectValidator, _update);
 */
const updateProjectValidator = validator("json", updateProjectValidatorSchema);

/**
 * Represents the validated data for updating a project.
 *
 * Inferred from the project update schema to ensure
 * consistent request data types.
 */
export type UpdateProjectValidatorSchema = z.infer<
  typeof updateProjectValidatorSchema
>;

/**
 * Represents the Hono request context for validated project update requests.
 *
 * Preserves the inferred JSON payload and authenticated
 * user context for use in controllers.
 *
 * @example
 * const update = (ctx: UpdateProjectContext) => ctx.req.valid("json");
 */
export type UpdateProjectContext = ValidatorContext<
  typeof updateProjectValidator,
  AuthEnv
>;

export default updateProjectValidator;
