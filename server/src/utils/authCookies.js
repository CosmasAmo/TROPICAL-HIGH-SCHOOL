import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

const SESSION_TTL_FALLBACK = 8 * 60 * 60 * 1000;
const ISSUER = 'tropical-high-school';
const AUDIENCE = 'ths-admin';

export function createCsrfToken() {
  return crypto.randomBytes(32).toString('hex');
}

export function setCsrfCookie(res, token) {
  res.cookie(env.jwt.csrfCookieName, token, {
    httpOnly: false,
    secure: env.jwt.cookieSecure,
    sameSite: env.jwt.cookieSameSite,
    path: '/',
    maxAge: SESSION_TTL_FALLBACK,
  });
}

export function ensureCsrfToken(req, res, rotate = false) {
  const existing = req.cookies?.[env.jwt.csrfCookieName];
  if (!rotate && typeof existing === 'string' && /^[a-f0-9]{64}$/.test(existing)) {
    return existing;
  }
  const token = createCsrfToken();
  setCsrfCookie(res, token);
  return token;
}

export function signSession(user) {
  return jwt.sign(
    {
      sub: String(user.id),
      role: user.role,
      tv: user.token_version ?? 0,
    },
    env.jwt.secret,
    { expiresIn: env.jwt.expiresIn, issuer: ISSUER, audience: AUDIENCE },
  );
}

export function verifySession(token) {
  return jwt.verify(token, env.jwt.secret, { issuer: ISSUER, audience: AUDIENCE });
}

export function setAuthCookie(res, token) {
  const decoded = jwt.decode(token);
  const maxAge = decoded?.exp ? Math.max(0, decoded.exp * 1000 - Date.now()) : SESSION_TTL_FALLBACK;
  res.cookie(env.jwt.cookieName, token, {
    httpOnly: true,
    secure: env.jwt.cookieSecure,
    sameSite: env.jwt.cookieSameSite,
    path: '/',
    maxAge,
  });
}

export function clearAuthCookie(res) {
  res.clearCookie(env.jwt.cookieName, {
    httpOnly: true,
    secure: env.jwt.cookieSecure,
    sameSite: env.jwt.cookieSameSite,
    path: '/',
  });
}

export function clearCsrfCookie(res) {
  res.clearCookie(env.jwt.csrfCookieName, {
    httpOnly: false,
    secure: env.jwt.cookieSecure,
    sameSite: env.jwt.cookieSameSite,
    path: '/',
  });
}
