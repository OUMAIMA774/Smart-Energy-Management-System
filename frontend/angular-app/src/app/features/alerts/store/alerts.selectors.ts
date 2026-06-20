import { createFeatureSelector, createSelector } from '@ngrx/store';
import { AlertsState } from './alerts.reducer';

export const selectAlertsState = createFeatureSelector<AlertsState>('alerts');

export const selectAlerts = createSelector(
  selectAlertsState,
  (state) => state.alerts
);

export const selectSelectedAlert = createSelector(
  selectAlertsState,
  (state) => state.selectedAlert
);

export const selectAlertRules = createSelector(
  selectAlertsState,
  (state) => state.alertRules
);

export const selectRecommendations = createSelector(
  selectAlertsState,
  (state) => state.recommendations
);

export const selectAlertsFilters = createSelector(
  selectAlertsState,
  (state) => state.filters
);

export const selectAlertsPagination = createSelector(
  selectAlertsState,
  (state) => state.pagination
);

export const selectAlertsLoading = createSelector(
  selectAlertsState,
  (state) => state.loading
);

export const selectAlertsError = createSelector(
  selectAlertsState,
  (state) => state.error
);

// Derived selectors
export const selectNewAlertsCount = createSelector(
  selectAlerts,
  (alerts) => alerts.filter((a) => a.status === 'NEW').length
);

export const selectCriticalAlertsCount = createSelector(
  selectAlerts,
  (alerts) => alerts.filter((a) => a.severity === 'CRITICAL' && a.status === 'NEW').length
);

export const selectHighPriorityRecommendations = createSelector(
  selectRecommendations,
  (recommendations) => recommendations.filter((r) => r.priority === 'HIGH' || r.priority === 'CRITICAL')
);

export const selectEnabledAlertRules = createSelector(
  selectAlertRules,
  (rules) => rules.filter((r) => r.enabled)
);
