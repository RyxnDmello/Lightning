import User from "@models/user.model";
import Project from "@models/project.model";

import ApiError from "@errors/ApiError";

/**
 * A service function that retrieves all projects owned by a user.
 *
 * Verifies that the user exists and retrieves their associated
 * projects with the relevant details.
 *
 * @param uid - The ID of the authenticated user.
 *
 * @returns An array of projects containing their identifiers and details.
 *
 * @throws An ApiError if the user no longer exists.
 *
 * @example
 * const result = await projects("uid");
 */
const projects = async (uid: string) => {
  const dbUser = await User.exists({
    _id: uid,
  });

  if (!dbUser) {
    throw new ApiError(
      "Your Session Is No Longer Valid, Please Login Again",
      "ACCESS_TOKEN_INVALID",
    );
  }

  const dbProjects = await Project.find(
    {
      owner: uid,
    },
    {
      _id: 1,
      name: 1,
      description: 1,
      documentation: 1,
      tags: 1,
    },
  ).lean({
    versionKey: false,
  });

  return dbProjects.map(({ _id, ...project }) => ({
    id: _id,
    ...project,
  }));
};

export default projects;
