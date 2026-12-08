import { Hono } from "hono";

import {
  _create,
  _update,
  _delete,
  _project,
  _projects,
} from "@controllers/project.controller";

import authorize from "@middlewares/authorize.middleware";

import createProjectValidator from "@validators/project/create.validator";
import updateProjectValidator from "@validators/project/update.validator";

/**
 * Defines the project management routes for the application.
 *
 * Provides endpoints for creating, retrieving, updating,
 * and deleting projects owned by authenticated users.
 *
 * All routes require valid access token authorization.
 */
const router = new Hono();

router.use(authorize);

router.get("/", _projects);
router.post("/", createProjectValidator, _create);

router.get("/:id", _project);
router.patch("/:id", updateProjectValidator, _update);
router.delete("/:id", _delete);

export default router;
