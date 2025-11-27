/**
 * Gateway Authentication Middleware
 * Supports JWT tokens, API Keys, and session-based auth
 */

import { Request, Response, NextFunction } from 'express';
import jwt, { SignOptions } from 'jsonwebtoken';
import { db } from '../../db';
import { users } from '@shared/schema';
import { eq } from 'drizzle-orm';

export type GatewayClientType = 'sicrep' | 'regira' | 'solar' | 'mining' | 'public';

export interface GatewayRequest extends Request {
  gateway?: {
    clientId: string;
    clientType: GatewayClientType;
    userId?: string;
    permissions: string[];
    authenticated: boolean;
  };
}

type ClientType = 'core' | 'regira' | 'solar' | 'mining' | 'analytics';

const JWT_SECRET = process.env.GATEWAY_JWT_SECRET || process.env.SESSION_SECRET || 'gateway-secret';

const API_KEYS: Record<string, { clientType: GatewayClientType; permissions: string[] }> = {
  [process.env.REGIRA_API_KEY || 'regira-dev-key']: {
    clientType: 'regira',
    permissions: ['esg:read', 'traceability:read', 'reports:generate'],
  },
  [process.env.SOLAR_API_KEY || 'solar-dev-key']: {
    clientType: 'solar',
    permissions: ['esg:read', 'esg:write', 'traceability:read', 'reports:generate'],
  },
  [process.env.MINING_API_KEY || 'mining-dev-key']: {
    clientType: 'mining',
    permissions: ['esg:read', 'esg:write', 'traceability:full', 'reports:generate', 'certification:read'],
  },
};

const CLIENT_TYPE_MAP: Record<ClientType, GatewayClientType> = {
  core: 'sicrep',
  regira: 'regira',
  solar: 'solar',
  mining: 'mining',
  analytics: 'sicrep',
};

export function gatewayAuth(clientType: ClientType) {
  return async (req: GatewayRequest, res: Response, next: NextFunction) => {
    req.gateway = {
      clientId: 'anonymous',
      clientType: 'public',
      permissions: [],
      authenticated: false,
    };

    const apiKey = req.headers['x-api-key'] as string;
    if (apiKey && API_KEYS[apiKey]) {
      const config = API_KEYS[apiKey];
      req.gateway = {
        clientId: `apikey-${apiKey.substring(0, 8)}`,
        clientType: config.clientType,
        permissions: config.permissions,
        authenticated: true,
      };
      return next();
    }

    const authHeader = req.headers.authorization;
    if (authHeader?.startsWith('Bearer ')) {
      const token = authHeader.substring(7);
      try {
        const decoded = jwt.verify(token, JWT_SECRET) as {
          sub: string;
          clientType: GatewayClientType;
          permissions: string[];
        };
        
        req.gateway = {
          clientId: decoded.sub,
          clientType: decoded.clientType || CLIENT_TYPE_MAP[clientType],
          userId: decoded.sub,
          permissions: decoded.permissions || [],
          authenticated: true,
        };
        return next();
      } catch (error) {
        console.error('JWT verification failed:', error);
      }
    }

    if ((req as any).session?.userId) {
      const userId = (req as any).session.userId;
      try {
        const [user] = await db
          .select()
          .from(users)
          .where(eq(users.id, userId))
          .limit(1);

        if (user) {
          req.gateway = {
            clientId: user.id,
            clientType: 'sicrep',
            userId: user.id,
            permissions: getPermissionsForRole(user.role),
            authenticated: true,
          };
          return next();
        }
      } catch (error) {
        console.error('Session user lookup failed:', error);
      }
    }

    if (clientType === 'regira') {
      req.gateway = {
        clientId: 'public',
        clientType: 'public',
        permissions: ['public:read'],
        authenticated: false,
      };
      return next();
    }

    if (!req.gateway.authenticated && (clientType === 'core' || clientType === 'analytics')) {
      return res.status(401).json({
        error: 'Authentication Required',
        message: 'Please provide a valid API key, JWT token, or session',
      });
    }

    next();
  };
}

function getPermissionsForRole(role: string): string[] {
  const rolePermissions: Record<string, string[]> = {
    admin: ['*'],
    gerente_general: ['esg:full', 'traceability:full', 'certification:full', 'reports:full'],
    manager_operaciones: ['esg:read', 'traceability:full', 'certification:read', 'reports:generate'],
    cps: ['certification:full', 'traceability:read'],
    evaluador: ['certification:read', 'certification:evaluate'],
    auditor: ['certification:audit', 'reports:generate'],
    proveedor: ['certification:request', 'traceability:read'],
    viewer: ['esg:read', 'reports:read'],
  };

  return rolePermissions[role] || ['public:read'];
}

export function requirePermission(permission: string) {
  return (req: GatewayRequest, res: Response, next: NextFunction) => {
    if (!req.gateway?.authenticated) {
      return res.status(401).json({
        error: 'Authentication Required',
        message: 'Please authenticate to access this resource',
      });
    }

    const permissions = req.gateway?.permissions || [];

    if (permissions.includes('*')) {
      return next();
    }

    if (!permissions.includes(permission)) {
      return res.status(403).json({
        error: 'Permission Denied',
        message: `You don't have permission: ${permission}`,
        required: permission,
        granted: permissions,
      });
    }

    next();
  };
}

export function generateGatewayToken(payload: {
  sub: string;
  clientType: GatewayClientType;
  permissions: string[];
  expiresIn?: number;
}): string {
  const signOptions: SignOptions = {
    expiresIn: payload.expiresIn ?? 24 * 60 * 60
  };
  
  return jwt.sign(
    {
      sub: payload.sub,
      clientType: payload.clientType,
      permissions: payload.permissions,
      iat: Math.floor(Date.now() / 1000),
    },
    JWT_SECRET,
    signOptions
  );
}
