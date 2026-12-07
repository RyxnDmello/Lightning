import { serve } from "bun";

import app from "@/app";

import env from "@constants/environment";

/**
 * The configured port used by the Bun HTTP server.
 */
const PORT = env.GLOBAL.PORT;

console.log(`ACTIVE | ${PORT}`);

/**
 * Starts the Bun HTTP server on the configured port.
 *
 * Delegates incoming HTTP requests to the root Hono application.
 */
serve({
  port: PORT,
  fetch: app.fetch,
});
