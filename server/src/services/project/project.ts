import User from "@models/user.model";
import Project from "@models/project.model";

import ApiError from "@errors/ApiError";

/**
 * A service function that retrieves an existing project.
 *
 * Verifies that the user exists and retrieves the requested
 * project only if it belongs to the authenticated user.
 *
 * @param uid - The ID of the authenticated user.
 * @param pid - The ID of the project to retrieve.
 *
 * @returns The project's identifier and associated details.
 *
 * @throws An ApiError if the user no longer exists.
 * @throws An ApiError if the project does not exist or is inaccessible.
 *
 * @example
 * const result = await project("uid", "pid");
 */
const project = async (uid: string, pid: string) => {
  const dbUser = await User.exists({
    _id: uid,
  });

  if (!dbUser) {
    throw new ApiError(
      "Your Session Is No Longer Valid, Please Login Again",
      "ACCESS_TOKEN_INVALID",
    );
  }

  const dbProject = await Project.findOne(
    {
      _id: pid,
      owner: uid,
    },
    {
      _id: 0,
      name: 1,
      description: 1,
      documentation: 1,
      tags: 1,
    },
  ).lean({
    versionKey: false,
  });

  if (!dbProject) {
    throw new ApiError(
      "Project Not Found Or You Do Not Have Access To It",
      "PROJECT_NOT_FOUND",
    );
  }

  const { _id, ...project } = dbProject;

  return {
    id: pid,
    ...project,
  };
};

export default project;
