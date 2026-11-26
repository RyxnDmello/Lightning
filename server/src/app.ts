import { Hono } from "hono";

import initialize from "@config/init.config";

import onError from "@middlewares/onError.middleware";
import notFound from "@middlewares/notFound.middleware";

import authRoutes from "@routes/auth.routes";

await initialize();

/**
 * Initializes the root Hono application with the `/api` base path.
 *
 * Configures global error handling and registers API routes.
 */
const app = new Hono().basePath("/api");

app.onError(onError);
app.notFound(notFound);

app.route("/auth", authRoutes);

export default app;
