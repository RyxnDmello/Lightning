import User from "@models/user.model";
import Project from "@models/project.model";

import type { UpdateProjectValidatorSchema } from "@validators/project/update.validator";

import ApiError from "@errors/ApiError";

/**
 * A service function that updates an existing project.
 *
 * Verifies that the user exists and updates the requested
 * project only if it belongs to the authenticated user.
 *
 * @param uid - The ID of the authenticated user.
 * @param pid - The ID of the project to update.
 * @param data - The validated project update data.
 *
 * @returns The project's identifier and updated details.
 *
 * @throws An ApiError if the user no longer exists.
 * @throws An ApiError if the project does not exist or is inaccessible.
 * @throws An error if the database update fails.
 *
 * @example
 * const result = await update("uid", "pid", {
 *   name: "Updated Project",
 * });
 */
const update = async (
  uid: string,
  pid: string,
  data: UpdateProjectValidatorSchema,
) => {
  const dbUser = await User.exists({
    _id: uid,
  });

  if (!dbUser) {
    throw new ApiError(
      "Your Session Is No Longer Valid, Please Login Again",
      "ACCESS_TOKEN_INVALID",
    );
  }

  const dbUpdatedProject = await Project.findOneAndUpdate(
    {
      _id: pid,
      owner: uid,
    },
    {
      $set: data,
    },
    {
      runValidators: true,
      returnDocument: "after",
      projection: {
        _id: 0,
        name: 1,
        description: 1,
        documentation: 1,
        tags: 1,
      },
    },
  ).lean({
    versionKey: false,
  });

  if (!dbUpdatedProject) {
    throw new ApiError(
      "Project Not Found Or You Do Not Have Access To It",
      "PROJECT_NOT_FOUND",
    );
  }

  const { _id, ...project } = dbUpdatedProject;

  return {
    id: pid,
    ...project,
  };
};

export default update;
