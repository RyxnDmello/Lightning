import auth from "./auth/auth";
import login from "./auth/login";
import verify from "./auth/verify";
import resend from "./auth/resend";
import refresh from "./auth/refresh";
import register from "./auth/register";

/**
 * Groups the authentication services into a single module.
 *
 * @example
 * const result = await authService.login(data);
 */
export default {
  auth,
  login,
  verify,
  resend,
  refresh,
  register,
};
