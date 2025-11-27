/**
 * API Gateway for SICREP Platform
 * Provides unified access to Domain Services for multiple applications
 * v2.1.0 - Analytics Service Integration
 * 
 * Namespaces:
 * - /api/core/v1/* - SICREP internal endpoints
 * - /api/regira/v1/* - ReGira public recycling app
 * - /api/analytics/v1/* - ESG Analytics & Trends
 * - /api/solar/v1/* - Solar monitoring (future)
 * - /api/mining/v1/* - Mining tracking (future)
 */

import { Router, Request, Response, NextFunction } from 'express';
import { gatewayAuth } from './middleware/auth';
import type { GatewayRequest } from './middleware/auth';
import { rateLimiter } from './middleware/rateLimiter';
import { coreRoutes } from './routes/core';
import { regiraRoutes } from './routes/regira';
import { analyticsRoutes } from './routes/analytics';

export const apiGateway = Router();

apiGateway.use('/api/core/v1', rateLimiter('core'), gatewayAuth('core'), coreRoutes);

apiGateway.use('/api/regira/v1', rateLimiter('regira'), gatewayAuth('regira'), regiraRoutes);

apiGateway.use('/api/analytics/v1', rateLimiter('core'), gatewayAuth('analytics'), analyticsRoutes);

apiGateway.get('/api/gateway/health', (req: Request, res: Response) => {
  res.json({
    status: 'healthy',
    version: '1.0.0',
    services: {
      core: { status: 'available', namespace: '/api/core/v1' },
      regira: { status: 'available', namespace: '/api/regira/v1' },
      analytics: { status: 'available', namespace: '/api/analytics/v1' },
      solar: { status: 'coming_soon', namespace: '/api/solar/v1' },
      mining: { status: 'coming_soon', namespace: '/api/mining/v1' },
    },
    timestamp: new Date().toISOString(),
  });
});

apiGateway.get('/api/gateway/info', (req: Request, res: Response) => {
  res.json({
    platform: 'SICREP',
    description: 'Sistema Integral de Certificación REP',
    version: '2.0.0',
    applications: {
      sicrep: {
        name: 'SICREP Core',
        description: 'Certificación industrial, trazabilidad, reportes RETC',
        endpoints: '/api/core/v1',
      },
      regira: {
        name: 'ReGira',
        description: 'Reciclaje gamificado para público general',
        endpoints: '/api/regira/v1',
        features: ['gamification', 'rewards', 'campaigns', 'events'],
      },
      solar: {
        name: 'Solar Monitor',
        description: 'Monitoreo de paneles solares fotovoltaicos',
        endpoints: '/api/solar/v1',
        status: 'coming_soon',
      },
      mining: {
        name: 'Mining Tracker',
        description: 'Trazabilidad de activos mineros',
        endpoints: '/api/mining/v1',
        status: 'coming_soon',
      },
    },
    documentation: '/api/gateway/docs',
    certification: {
      issuer: 'SICREP',
      law: 'Ley 20.920',
      seal: 'Certificado por SICREP',
    },
  });
});

apiGateway.use('/api/solar/v1', (req: Request, res: Response) => {
  res.status(503).json({
    error: 'Service Coming Soon',
    message: 'Solar monitoring API is under development',
    estimatedLaunch: 'Q2 2026',
  });
});

apiGateway.use('/api/mining/v1', (req: Request, res: Response) => {
  res.status(503).json({
    error: 'Service Coming Soon',
    message: 'Mining tracking API is under development',
    estimatedLaunch: 'Q2 2026',
  });
});

export type { GatewayRequest };
