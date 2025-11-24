/**
 * Pagination and Filtering Utilities for SICREP API
 * Provides standardized pagination, sorting, and filtering across all endpoints
 */
import { z } from "zod";
import { SQL, sql, and, or } from "drizzle-orm";
import { PgColumn } from "drizzle-orm/pg-core";

/**
 * Standard pagination query parameters schema
 */
export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  sortBy: z.string().optional(),
  sortOrder: z.enum(["asc", "desc"]).default("desc"),
});

export type PaginationParams = z.infer<typeof paginationSchema>;

/**
 * Standard paginated response structure
 */
export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

/**
 * Calculate pagination metadata
 */
export function calculatePagination(
  page: number,
  limit: number,
  total: number
): PaginatedResponse<any>["pagination"] {
  const totalPages = Math.ceil(total / limit);
  
  return {
    page,
    limit,
    total,
    totalPages,
    hasNext: page < totalPages,
    hasPrev: page > 1,
  };
}

/**
 * Build pagination SQL clauses (LIMIT and OFFSET)
 */
export function buildPaginationClause(params: PaginationParams) {
  const offset = (params.page - 1) * params.limit;
  
  return {
    limit: params.limit,
    offset,
  };
}

/**
 * Build ORDER BY clause from sort parameters
 */
export function buildOrderByClause(
  sortBy: string | undefined,
  sortOrder: "asc" | "desc",
  allowedColumns: Record<string, PgColumn>,
  defaultColumn: PgColumn
): SQL {
  // If no sortBy specified, use default
  if (!sortBy) {
    return sortOrder === "asc" ? sql`${defaultColumn} ASC` : sql`${defaultColumn} DESC`;
  }

  // Validate sortBy against allowed columns
  const column = allowedColumns[sortBy];
  if (!column) {
    // Invalid column, fall back to default
    return sortOrder === "asc" ? sql`${defaultColumn} ASC` : sql`${defaultColumn} DESC`;
  }

  return sortOrder === "asc" ? sql`${column} ASC` : sql`${column} DESC`;
}

/**
 * Date range filter schema
 */
export const dateRangeSchema = z.object({
  startDate: z.coerce.date().optional(),
  endDate: z.coerce.date().optional(),
});

export type DateRangeParams = z.infer<typeof dateRangeSchema>;

/**
 * Build date range WHERE clause
 */
export function buildDateRangeClause(
  dateColumn: PgColumn,
  dateRange: DateRangeParams
): SQL | undefined {
  const conditions: SQL[] = [];

  if (dateRange.startDate) {
    conditions.push(sql`${dateColumn} >= ${dateRange.startDate}`);
  }

  if (dateRange.endDate) {
    conditions.push(sql`${dateColumn} <= ${dateRange.endDate}`);
  }

  if (conditions.length === 0) {
    return undefined;
  }

  if (conditions.length === 1) {
    return conditions[0];
  }

  return sql`${conditions[0]} AND ${conditions[1]}`;
}

/**
 * Search filter schema (for text searches)
 */
export const searchSchema = z.object({
  search: z.string().min(1).optional(),
});

export type SearchParams = z.infer<typeof searchSchema>;

/**
 * Certifications filter schema
 * Status accepts any non-empty string to avoid rejecting valid data
 * (status values vary across different parts of the system)
 */
export const certificationsFilterSchema = z.object({
  status: z.string().min(1).optional(),
  providerId: z.string().uuid().optional(),
});

export type CertificationsFilterParams = z.infer<typeof certificationsFilterSchema>;

/**
 * Providers filter schema
 * Status uses enum values: normal, warning, critical, suspended
 */
export const providersFilterSchema = z.object({
  status: z.enum(["normal", "warning", "critical", "suspended"]).optional(),
  active: z.boolean().optional(),
});

export type ProvidersFilterParams = z.infer<typeof providersFilterSchema>;

/**
 * Users filter schema
 * Role uses enum values from userRoleEnum (16 roles total)
 */
export const usersFilterSchema = z.object({
  role: z.enum([
    "admin",
    "gerente_general",
    "manager_operaciones",
    "cps",
    "evaluador",
    "auditor",
    "comite",
    "proveedor",
    "cliente_mineria",
    "viewer",
    "analista",
    "coordinador",
    "tecnico",
    "inspector",
    "supervisor",
    "programador_nfc"
  ]).optional(),
  active: z.boolean().optional(),
  companyId: z.string().uuid().optional(),
});

export type UsersFilterParams = z.infer<typeof usersFilterSchema>;

/**
 * NFC Events filter schema
 */
export const nfcEventsFilterSchema = z.object({
  certificationId: z.string().uuid().optional(),
  action: z.string().min(1).optional(),
});

export type NFCEventsFilterParams = z.infer<typeof nfcEventsFilterSchema>;

/**
 * Workflow History filter schema
 */
export const workflowHistoryFilterSchema = z.object({
  certificationId: z.string().uuid().optional(),
  phase: z.string().min(1).optional(),
});

export type WorkflowHistoryFilterParams = z.infer<typeof workflowHistoryFilterSchema>;

/**
 * Build ILIKE search clause across multiple columns using Drizzle's or() helper
 * This ensures correct SQL precedence when combined with other filters
 */
export function buildSearchClause(
  searchTerm: string | undefined,
  columns: PgColumn[]
): SQL | undefined {
  if (!searchTerm || columns.length === 0) {
    return undefined;
  }

  const pattern = `%${searchTerm}%`;
  const conditions = columns.map(col => sql`${col} ILIKE ${pattern}`);

  if (conditions.length === 1) {
    return conditions[0];
  }

  // Use Drizzle's or() helper to properly group ILIKE conditions
  // This guarantees correct SQL precedence when combined with and() in combineWhereClauses
  return or(...conditions);
}

/**
 * Combine multiple WHERE clauses with AND using Drizzle's and() helper
 * This ensures correct SQL precedence for all filters
 */
export function combineWhereClauses(clauses: (SQL | undefined)[]): SQL | undefined {
  const validClauses = clauses.filter((c): c is SQL => c !== undefined);

  if (validClauses.length === 0) {
    return undefined;
  }

  if (validClauses.length === 1) {
    return validClauses[0];
  }

  // Use Drizzle's and() helper to properly combine clauses with correct precedence
  return and(...validClauses);
}
