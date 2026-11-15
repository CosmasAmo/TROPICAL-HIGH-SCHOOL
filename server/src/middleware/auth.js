import { env } from '../config/env.js';
import { queryOne } from '../config/db.js';
import { asyncHandler, ApiError, forbidden } from '../utils/errors.js';
import { clearAuthCookie, verifySession } from '../utils/authCookies.js';

export const requireAuth = asyncHandler(async (req, res, next) => {
  const token = req.cookies?.[env.jwt.cookieName];
  if (!token) throw new ApiError(401, 'Authentication required.');

  let payload;
  try {
    payload = verifySession(token);
  } catch {
    clearAuthCookie(res);
    throw new ApiError(401, 'Your session has expired. Please sign in again.');
  }

  const user = await queryOne(
    `SELECT id, name, email, role, is_active, token_version, last_login_at, created_at
     FROM users WHERE id = ? LIMIT 1`,
    [payload.sub],
  );

  if (!user || !user.is_active) {
    clearAuthCookie(res);
    throw new ApiError(401, 'This account is no longer active.');
  }

  if (Number(user.token_version) !== Number(payload.tv)) {
    clearAuthCookie(res);
    throw new ApiError(401, 'Your session is no longer valid. Please sign in again.');
  }

  req.user = user;
  return next();
});

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) return next(new ApiError(401, 'Authentication required.'));
    if (!roles.includes(req.user.role)) return next(forbidden());
    return next();
  };
}

export const requireSuperAdmin = requireRole('super_admin');
export const requireManager = requireRole('super_admin', 'admin');
