/**
 * Analytics API Routes
 * Advanced ESG analytics endpoints powered by TypeScript engine
 */

import { Router, Response } from 'express';
import { GatewayRequest, requirePermission } from '../middleware/auth';
import { esgAnalytics } from '../../analytics/esg-analytics';

export const analyticsRoutes = Router();

function handleAnalyticsError(error: unknown, operation: string, res: Response) {
  console.error(`[Analytics] ${operation} error:`, error);
  res.status(500).json({
    error: `${operation} Failed`,
    message: 'An error occurred while processing your request. Please try again later.',
    timestamp: new Date().toISOString()
  });
}

analyticsRoutes.get('/esg/summary', async (req: GatewayRequest, res: Response) => {
  try {
    const result = await esgAnalytics.calculateCrossAppSummary();
    
    res.json({
      success: true,
      data: result,
      certifiedBy: 'SICREP'
    });
  } catch (error) {
    handleAnalyticsError(error, 'Summary Calculation', res);
  }
});

analyticsRoutes.get('/esg/trends', async (req: GatewayRequest, res: Response) => {
  try {
    const { source_app, metric, start_date, end_date } = req.query;
    
    const result = await esgAnalytics.calculateTrends({
      sourceApp: source_app as string,
      metric: metric as string,
      startDate: start_date as string,
      endDate: end_date as string
    });
    
    res.json({
      success: true,
      data: result,
      metric: metric || 'co2Avoided',
      sourceApp: source_app || 'all',
      certifiedBy: 'SICREP'
    });
  } catch (error) {
    handleAnalyticsError(error, 'Trend Calculation', res);
  }
});

analyticsRoutes.get('/esg/materials', async (req: GatewayRequest, res: Response) => {
  try {
    const { source_app } = req.query;
    const result = await esgAnalytics.calculateMaterialAnalysis(source_app as string);
    
    res.json({
      success: true,
      data: result,
      certifiedBy: 'SICREP'
    });
  } catch (error) {
    handleAnalyticsError(error, 'Material Analysis', res);
  }
});

analyticsRoutes.get('/esg/predict', async (req: GatewayRequest, res: Response) => {
  try {
    const months = Math.max(1, Math.min(12, parseInt(req.query.months as string) || 3));
    const result = await esgAnalytics.predictFutureMetrics(months);
    
    res.json({
      success: true,
      data: result,
      certifiedBy: 'SICREP'
    });
  } catch (error) {
    handleAnalyticsError(error, 'Prediction', res);
  }
});

analyticsRoutes.get('/esg/copper-mark/:companyId', async (req: GatewayRequest, res: Response) => {
  try {
    const { companyId } = req.params;
    
    if (!companyId || typeof companyId !== 'string') {
      return res.status(400).json({
        error: 'Invalid Request',
        message: 'Company ID is required',
        timestamp: new Date().toISOString()
      });
    }
    
    const result = await esgAnalytics.calculateCopperMarkScore(companyId);
    
    res.json({
      success: true,
      data: result,
      certifiedBy: 'SICREP'
    });
  } catch (error) {
    handleAnalyticsError(error, 'CopperMark Calculation', res);
  }
});

analyticsRoutes.get('/impact/global', async (req: GatewayRequest, res: Response) => {
  try {
    const result = await esgAnalytics.getGlobalImpact();
    
    res.json({
      success: true,
      data: result,
      certifiedBy: 'SICREP'
    });
  } catch (error) {
    handleAnalyticsError(error, 'Global Impact Calculation', res);
  }
});

analyticsRoutes.get('/health', (req: GatewayRequest, res: Response) => {
  res.json({
    status: 'healthy',
    service: 'analytics',
    version: '1.0.0',
    engine: 'typescript',
    timestamp: new Date().toISOString()
  });
});
