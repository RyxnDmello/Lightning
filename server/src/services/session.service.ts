import create from "./session/create";
import refresh from "./session/refresh";

/**
 * Groups the session services into a single module.
 *
 * @example
 * const tokens = await sessionService.create("uid");
 * const result = await sessionService.refresh("token");
 */
export default {
  create,
  refresh,
};
