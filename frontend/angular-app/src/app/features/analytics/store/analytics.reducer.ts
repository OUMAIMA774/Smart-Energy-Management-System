import { createReducer, on } from '@ngrx/store';
import * as AnalyticsActions from './analytics.actions';
import {
  ConsumptionResponse,
  TrendResponse,
  ComparisonResponse,
  KPIData,
  AnalyticsFilters,
} from './analytics.actions';

export interface AnalyticsState {
  consumptionData: ConsumptionResponse | null;
  trends: TrendResponse | null;
  comparison: ComparisonResponse | null;
  kpis: KPIData | null;
  filters: AnalyticsFilters;
  loading: boolean;
  error: string | null;
}

export const initialState: AnalyticsState = {
  consumptionData: null,
  trends: null,
  comparison: null,
  kpis: null,
  filters: {
    granularity: 'DAILY',
    period: '7d',
  },
  loading: false,
  error: null,
};

export const analyticsReducer = createReducer(
  initialState,

  // Load consumption data
  on(AnalyticsActions.loadConsumptionData, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(AnalyticsActions.loadConsumptionDataSuccess, (state, { response }) => ({
    ...state,
    consumptionData: response,
    loading: false,
  })),
  on(AnalyticsActions.loadConsumptionDataFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),

  // Load trends
  on(AnalyticsActions.loadTrends, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(AnalyticsActions.loadTrendsSuccess, (state, { response }) => ({
    ...state,
    trends: response,
    loading: false,
  })),
  on(AnalyticsActions.loadTrendsFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),

  // Load comparison
  on(AnalyticsActions.loadComparison, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(AnalyticsActions.loadComparisonSuccess, (state, { response }) => ({
    ...state,
    comparison: response,
    loading: false,
  })),
  on(AnalyticsActions.loadComparisonFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),

  // Load KPIs
  on(AnalyticsActions.loadKPIs, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(AnalyticsActions.loadKPIsSuccess, (state, { kpis }) => ({
    ...state,
    kpis,
    loading: false,
  })),
  on(AnalyticsActions.loadKPIsFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),

  // Set filters
  on(AnalyticsActions.setAnalyticsFilters, (state, { filters }) => ({
    ...state,
    filters: { ...state.filters, ...filters },
  })),

  // Clear error
  on(AnalyticsActions.clearAnalyticsError, (state) => ({
    ...state,
    error: null,
  }))
);
