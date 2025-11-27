/**
 * Domain Services Index
 * Exports all domain services for use by API Gateway and routes
 */

export { ESGService, esgService } from './ESGService';
export { TraceabilityService, traceabilityService } from './TraceabilityService';
export { CertificationService, certificationService } from './CertificationService';
export { ReportService, reportService } from './ReportService';

export type { 
  IESGService, 
  MaterialData, 
  ESGMetricsResult, 
  AggregatedESGResult 
} from '../interfaces/IESGService';

export type { 
  ITraceabilityService, 
  TraceabilityTag, 
  TraceabilityEvent, 
  CreateTagOptions, 
  RecordEventOptions,
  SourceApp 
} from '../interfaces/ITraceabilityService';

export type { 
  ICertificationService, 
  CertificationData, 
  CertificationSeal 
} from '../interfaces/ICertificationService';

export type { 
  IReportService, 
  ReportData, 
  GeneratedReport 
} from '../interfaces/IReportService';
