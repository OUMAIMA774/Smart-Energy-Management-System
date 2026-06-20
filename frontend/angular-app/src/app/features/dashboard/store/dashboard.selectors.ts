import { createFeatureSelector, createSelector } from '@ngrx/store';
import { DashboardState } from './dashboard.reducer';

export const selectDashboardState = createFeatureSelector<DashboardState>('dashboard');

export const selectDashboardKPIs = createSelector(
  selectDashboardState,
  (state) => state.kpis
);

export const selectConsumptionChartData = createSelector(
  selectDashboardState,
  (state) => state.chartData
);

export const selectRecentAlerts = createSelector(
  selectDashboardState,
  (state) => state.recentAlerts
);

export const selectDashboardLoading = createSelector(
  selectDashboardState,
  (state) => state.loading
);

export const selectDashboardError = createSelector(
  selectDashboardState,
  (state) => state.error
);

export const selectAutoRefreshEnabled = createSelector(
  selectDashboardState,
  (state) => state.autoRefreshEnabled
);

export const selectLastRefresh = createSelector(
  selectDashboardState,
  (state) => state.lastRefresh
);

export const selectCriticalAlertsCount = createSelector(
  selectRecentAlerts,
  (alerts) => alerts.filter(alert => alert.severity === 'CRITICAL' && alert.status === 'NEW').length
);

export const selectHighAlertsCount = createSelector(
  selectRecentAlerts,
  (alerts) => alerts.filter(alert => alert.severity === 'HIGH' && alert.status === 'NEW').length
);
