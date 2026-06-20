import { createAction, props } from '@ngrx/store';

export interface ConsumptionData {
  timestamp: string;
  value: number;
  sensorId?: string;
  sensorName?: string;
}

export interface ConsumptionResponse {
  data: ConsumptionData[];
  granularity: 'HOURLY' | 'DAILY' | 'WEEKLY' | 'MONTHLY';
  from: string;
  to: string;
}

export interface TrendData {
  period: string;
  value: number;
  change: number;
  changePercentage: number;
}

export interface TrendResponse {
  trends: TrendData[];
  period: '7d' | '30d' | '90d';
}

export interface ComparisonData {
  sensorId: string;
  sensorName: string;
  data: ConsumptionData[];
  total: number;
  average: number;
  peak: number;
}

export interface ComparisonResponse {
  sensors: ComparisonData[];
  from: string;
  to: string;
}

export interface KPIData {
  totalConsumption: number;
  averageConsumption: number;
  peakConsumption: number;
  efficiency: number;
  activeSensors: number;
  period: string;
}

export interface AnalyticsFilters {
  tenantId?: string;
  sensorId?: string;
  from?: string;
  to?: string;
  granularity?: 'HOURLY' | 'DAILY' | 'WEEKLY' | 'MONTHLY';
  period?: '7d' | '30d' | '90d';
}

// Load consumption data
export const loadConsumptionData = createAction(
  '[Analytics] Load Consumption Data',
  props<{ filters: AnalyticsFilters }>()
);

export const loadConsumptionDataSuccess = createAction(
  '[Analytics] Load Consumption Data Success',
  props<{ response: ConsumptionResponse }>()
);

export const loadConsumptionDataFailure = createAction(
  '[Analytics] Load Consumption Data Failure',
  props<{ error: string }>()
);

// Load trends
export const loadTrends = createAction(
  '[Analytics] Load Trends',
  props<{ tenantId: string; period: '7d' | '30d' | '90d'; sensorId?: string }>()
);

export const loadTrendsSuccess = createAction(
  '[Analytics] Load Trends Success',
  props<{ response: TrendResponse }>()
);

export const loadTrendsFailure = createAction(
  '[Analytics] Load Trends Failure',
  props<{ error: string }>()
);

// Load comparison
export const loadComparison = createAction(
  '[Analytics] Load Comparison',
  props<{ sensorIds: string[]; from: string; to: string }>()
);

export const loadComparisonSuccess = createAction(
  '[Analytics] Load Comparison Success',
  props<{ response: ComparisonResponse }>()
);

export const loadComparisonFailure = createAction(
  '[Analytics] Load Comparison Failure',
  props<{ error: string }>()
);

// Load KPIs
export const loadKPIs = createAction(
  '[Analytics] Load KPIs',
  props<{ tenantId: string; sensorId?: string; period?: string }>()
);

export const loadKPIsSuccess = createAction(
  '[Analytics] Load KPIs Success',
  props<{ kpis: KPIData }>()
);

export const loadKPIsFailure = createAction(
  '[Analytics] Load KPIs Failure',
  props<{ error: string }>()
);

// Set filters
export const setAnalyticsFilters = createAction(
  '[Analytics] Set Filters',
  props<{ filters: AnalyticsFilters }>()
);

// Clear errors
export const clearAnalyticsError = createAction('[Analytics] Clear Error');
