import create from "./project/create";
import update from "./project/update";
import project from "./project/project";
import projects from "./project/projects";

/**
 * Groups the project services into a single module.
 *
 * Provides operations for creating, retrieving, listing,
 * and updating user-owned projects.
 *
 * @example
 * const result = await projectService.create(uid, data);
 */
export default {
  create,
  update,
  project,
  projects,
};
