import { Hono } from "hono";

import {
  _auth,
  _login,
  _verify,
  _resend,
  _refresh,
  _register,
} from "@controllers/auth.controller";

import authorize from "@middlewares/authorize.middleware";

import loginValidator from "@validators/auth/login.validator";
import verifyValidator from "@validators/auth/verify.validator";
import registerValidator from "@validators/auth/register.validator";

/**
 * Defines the authentication routes for the application.
 *
 * Handles user authentication, registration, verification,
 * OTP resending, and access token renewal.
 *
 * Protected routes require valid access token authorization,
 * while public routes validate their respective request data.
 */
const router = new Hono();

router.get("/", authorize, _auth);

router.post("/login", loginValidator, _login);
router.post("/register", registerValidator, _register);

router.post("/verify/:id", verifyValidator, _verify);
router.post("/verify/:id/resend", _resend);

router.post("/refresh", _refresh);

export default router;
