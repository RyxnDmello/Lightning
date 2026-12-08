import User from "@models/user.model";
import Project from "@models/project.model";

import { CreateProjectValidatorSchema } from "@validators/project/create.validator";

import ApiError from "@errors/ApiError";

/**
 * A service function that creates a new project.
 *
 * Verifies that the project owner exists before creating
 * a project with the provided validated data.
 *
 * @param uid - The ID of the user creating the project.
 * @param data - The validated project creation data.
 *
 * @returns The metadata of the newly created project.
 *
 * @throws An ApiError if the project owner no longer exists.
 * @throws An error if project creation fails.
 *
 * @example
 * const result = await create("uid", {
 *   name: "Lightning API",
 *   tags: ["backend", "api"],
 * });
 */
const create = async (uid: string, data: CreateProjectValidatorSchema) => {
  const dbUser = await User.exists({
    _id: uid,
  });

  if (!dbUser) {
    throw new ApiError(
      "Your Session Is No Longer Valid, Please Login Again",
      "ACCESS_TOKEN_INVALID",
    );
  }

  const { id, name, description, documentation, tags } = await new Project({
    owner: uid,
    ...data,
  }).save();

  return {
    id,
    name,
    description,
    documentation,
    tags,
  };
};

export default create;
