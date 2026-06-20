import { createReducer, on } from '@ngrx/store';
import * as DashboardActions from './dashboard.actions';
import { DashboardKPI, ConsumptionChartData, RecentAlert } from './dashboard.actions';

export interface DashboardState {
  kpis: DashboardKPI | null;
  chartData: ConsumptionChartData | null;
  recentAlerts: RecentAlert[];
  loading: boolean;
  error: string | null;
  autoRefreshEnabled: boolean;
  lastRefresh: Date | null;
}

export const initialState: DashboardState = {
  kpis: null,
  chartData: null,
  recentAlerts: [],
  loading: false,
  error: null,
  autoRefreshEnabled: true,
  lastRefresh: null
};

export const dashboardReducer = createReducer(
  initialState,

  // Load KPIs
  on(DashboardActions.loadDashboardKPIs, (state) => ({
    ...state,
    loading: true,
    error: null
  })),
  on(DashboardActions.loadDashboardKPIsSuccess, (state, { kpis }) => ({
    ...state,
    kpis,
    loading: false,
    error: null,
    lastRefresh: new Date()
  })),
  on(DashboardActions.loadDashboardKPIsFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error
  })),

  // Load Consumption Data
  on(DashboardActions.loadConsumptionData, (state) => ({
    ...state,
    loading: true,
    error: null
  })),
  on(DashboardActions.loadConsumptionDataSuccess, (state, { chartData }) => ({
    ...state,
    chartData,
    loading: false,
    error: null
  })),
  on(DashboardActions.loadConsumptionDataFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error
  })),

  // Load Recent Alerts
  on(DashboardActions.loadRecentAlerts, (state) => ({
    ...state,
    loading: true,
    error: null
  })),
  on(DashboardActions.loadRecentAlertsSuccess, (state, { alerts }) => ({
    ...state,
    recentAlerts: alerts,
    loading: false,
    error: null
  })),
  on(DashboardActions.loadRecentAlertsFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error
  })),

  // Refresh Dashboard
  on(DashboardActions.refreshDashboard, (state) => ({
    ...state,
    loading: true,
    error: null
  })),

  // Clear Error
  on(DashboardActions.clearDashboardError, (state) => ({
    ...state,
    error: null
  })),

  // Set Auto Refresh
  on(DashboardActions.setAutoRefresh, (state, { enabled }) => ({
    ...state,
    autoRefreshEnabled: enabled
  }))
);
