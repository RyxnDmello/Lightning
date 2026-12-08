import type { ProtectedContext } from "@type/auth";

import projectService from "@services/project.service";

import type { CreateProjectContext } from "@validators/project/create.validator";
import type { UpdateProjectContext } from "@validators/project/update.validator";

import { ApiErrorResponse } from "@errors/ApiError";

/**
 * A controller function that retrieves an existing project.
 *
 * Retrieves the project identifier and authenticated user's ID,
 * then delegates the operation to the corresponding project service.
 *
 * @param ctx - The authenticated Hono request context.
 *
 * @returns The project details or an error response if the ID is missing.
 *
 * @example
 * router.get("/:id", _project);
 */
export const _project = async (ctx: ProtectedContext) => {
  const { uid } = ctx.get("auth");

  const pid = ctx.req.param("id");

  if (!pid) {
    return ApiErrorResponse(ctx, {
      error: "Project ID Must Be Provided",
      code: "BAD_REQUEST",
    });
  }

  const result = await projectService.project(uid, pid);

  return ctx.json(result, 200);
};

/**
 * A controller function that retrieves all projects owned by a user.
 *
 * Retrieves the authenticated user's ID and delegates project
 * retrieval to the corresponding project service.
 *
 * @param ctx - The authenticated Hono request context.
 *
 * @returns An array of projects owned by the authenticated user.
 *
 * @example
 * router.get("/", _projects);
 */
export const _projects = async (ctx: ProtectedContext) => {
  const { uid } = ctx.get("auth");

  const result = await projectService.projects(uid);

  return ctx.json(result, 200);
};

/**
 * A controller function that handles project creation.
 *
 * Retrieves the authenticated user's ID and validated project
 * data, then delegates creation to the corresponding service.
 *
 * @param ctx - The Hono request context containing validated project data.
 *
 * @returns The metadata of the newly created project.
 *
 * @example
 * router.post("/", createProjectValidator, _create);
 */
export const _create = async (ctx: CreateProjectContext) => {
  const { uid } = ctx.get("auth");

  const data = ctx.req.valid("json");

  const result = await projectService.create(uid, data);

  return ctx.json(result, 201);
};

/**
 * A controller function that handles project updates.
 *
 * Retrieves the project identifier, authenticated user's ID,
 * and validated update data before delegating to the project service.
 *
 * @param ctx - The Hono request context containing validated update data.
 *
 * @returns The updated project details or an error response
 * if the project identifier is missing.
 *
 * @example
 * router.patch("/:id", updateProjectValidator, _update);
 */
export const _update = async (ctx: UpdateProjectContext) => {
  const { uid } = ctx.get("auth");

  const data = ctx.req.valid("json");

  const pid = ctx.req.param("id");

  if (!pid) {
    return ApiErrorResponse(ctx, {
      error: "Project ID Must Be Provided",
      code: "BAD_REQUEST",
    });
  }

  const result = await projectService.update(uid, pid, data);

  return ctx.json(result, 200);
};

/**
 * A placeholder controller function for project deletion.
 *
 * Returns a not implemented error until project deletion
 * and dependent resource cleanup are supported.
 *
 * @param ctx - The authenticated Hono request context.
 *
 * @returns An HTTP error response indicating deletion is not implemented.
 *
 * @example
 * router.delete("/:id", _delete);
 */
export const _delete = async (ctx: ProtectedContext) => {
  return ApiErrorResponse(ctx, {
    error: "Project Deletion Is Not Yet Implemented",
    code: "NOT_IMPLEMENTED",
  });
};
