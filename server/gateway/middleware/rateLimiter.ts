/**
 * Rate Limiter Middleware for API Gateway
 * Different limits per client type
 */

import { Request, Response } from 'express';
import rateLimit from 'express-rate-limit';

type ClientType = 'core' | 'regira' | 'solar' | 'mining';

const RATE_LIMITS: Record<ClientType, { windowMs: number; max: number }> = {
  core: { windowMs: 60 * 1000, max: 200 },
  regira: { windowMs: 60 * 1000, max: 100 },
  solar: { windowMs: 60 * 1000, max: 150 },
  mining: { windowMs: 60 * 1000, max: 150 },
};

const limiters: Map<ClientType, ReturnType<typeof rateLimit>> = new Map();

export function rateLimiter(clientType: ClientType) {
  if (!limiters.has(clientType)) {
    const config = RATE_LIMITS[clientType];
    limiters.set(
      clientType,
      rateLimit({
        windowMs: config.windowMs,
        max: config.max,
        standardHeaders: true,
        legacyHeaders: false,
        validate: false,
        keyGenerator: (req: Request) => {
          const apiKey = req.headers['x-api-key'] as string;
          if (apiKey) {
            return `apikey-${apiKey.substring(0, 8)}`;
          }
          return req.ip || 'unknown';
        },
        handler: (req: Request, res: Response) => {
          res.status(429).json({
            error: 'Too Many Requests',
            message: `Rate limit exceeded for ${clientType} API`,
            retryAfter: Math.ceil(config.windowMs / 1000),
          });
        },
      })
    );
  }

  return limiters.get(clientType)!;
}
