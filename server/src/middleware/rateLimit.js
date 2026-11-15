import rateLimit from 'express-rate-limit';
import { env } from '../config/env.js';

const json = (message) => ({ success: false, message });

export const apiLimiter = rateLimit({
  windowMs: env.rateLimits.api.windowMs,
  max: env.rateLimits.api.max,
  standardHeaders: true,
  legacyHeaders: false,
  message: json('Too many requests. Please wait a moment and try again.'),
  skip: (req) => req.method === 'OPTIONS',
});

export const loginLimiter = rateLimit({
  windowMs: env.rateLimits.login.windowMs,
  max: env.rateLimits.login.max,
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  message: json('Too many sign-in attempts. Please wait before trying again.'),
});

export const enquiryLimiter = rateLimit({
  windowMs: env.rateLimits.enquiry.windowMs,
  max: env.rateLimits.enquiry.max,
  standardHeaders: true,
  legacyHeaders: false,
  message: json(
    'Several enquiries have already been sent from this connection. Please wait a while, or contact the school office directly.',
  ),
});
