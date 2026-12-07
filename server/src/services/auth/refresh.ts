import sessionService from "@services/session.service";

/**
 * A service function that refreshes an authentication session.
 *
 * Delegates refresh token validation and rotation to the session
 * service, which generates a new access and refresh token pair
 * for the existing authentication session.
 *
 * @param token - The raw refresh token to validate and rotate.
 *
 * @returns The refreshed authentication tokens.
 *
 * @throws An error if the refresh token is invalid, expired,
 * or the session renewal fails.
 *
 * @example
 * const result = await refresh("token");
 */
const refresh = async (token: string) => {
  return await sessionService.refresh(token);
};

export default refresh;
