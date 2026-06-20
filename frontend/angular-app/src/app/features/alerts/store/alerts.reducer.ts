import { createReducer, on } from '@ngrx/store';
import * as AlertsActions from './alerts.actions';
import { Alert, AlertRule, Recommendation, AlertsFilters } from './alerts.actions';

export interface AlertsState {
  alerts: Alert[];
  selectedAlert: Alert | null;
  alertRules: AlertRule[];
  recommendations: Recommendation[];
  filters: AlertsFilters;
  pagination: {
    totalElements: number;
    totalPages: number;
    currentPage: number;
    pageSize: number;
  };
  loading: boolean;
  error: string | null;
}

const initialState: AlertsState = {
  alerts: [],
  selectedAlert: null,
  alertRules: [],
  recommendations: [],
  filters: {},
  pagination: {
    totalElements: 0,
    totalPages: 0,
    currentPage: 0,
    pageSize: 10,
  },
  loading: false,
  error: null,
};

export const alertsReducer = createReducer(
  initialState,

  // Load Alerts
  on(AlertsActions.loadAlerts, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(AlertsActions.loadAlertsSuccess, (state, { response }) => ({
    ...state,
    alerts: response.content,
    pagination: {
      totalElements: response.totalElements,
      totalPages: response.totalPages,
      currentPage: response.number,
      pageSize: response.size,
    },
    loading: false,
  })),
  on(AlertsActions.loadAlertsFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),

  // Load Alert By ID
  on(AlertsActions.loadAlertById, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(AlertsActions.loadAlertByIdSuccess, (state, { alert }) => ({
    ...state,
    selectedAlert: alert,
    loading: false,
  })),
  on(AlertsActions.loadAlertByIdFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),

  // Acknowledge Alert
  on(AlertsActions.acknowledgeAlert, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(AlertsActions.acknowledgeAlertSuccess, (state, { alert }) => ({
    ...state,
    alerts: state.alerts.map((a) => (a.id === alert.id ? alert : a)),
    selectedAlert: state.selectedAlert?.id === alert.id ? alert : state.selectedAlert,
    loading: false,
  })),
  on(AlertsActions.acknowledgeAlertFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),

  // Resolve Alert
  on(AlertsActions.resolveAlert, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(AlertsActions.resolveAlertSuccess, (state, { alert }) => ({
    ...state,
    alerts: state.alerts.map((a) => (a.id === alert.id ? alert : a)),
    selectedAlert: state.selectedAlert?.id === alert.id ? alert : state.selectedAlert,
    loading: false,
  })),
  on(AlertsActions.resolveAlertFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),

  // Dismiss Alert
  on(AlertsActions.dismissAlert, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(AlertsActions.dismissAlertSuccess, (state, { alert }) => ({
    ...state,
    alerts: state.alerts.map((a) => (a.id === alert.id ? alert : a)),
    selectedAlert: state.selectedAlert?.id === alert.id ? alert : state.selectedAlert,
    loading: false,
  })),
  on(AlertsActions.dismissAlertFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),

  // Load Alert Rules
  on(AlertsActions.loadAlertRules, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(AlertsActions.loadAlertRulesSuccess, (state, { response }) => ({
    ...state,
    alertRules: response.content,
    pagination: {
      totalElements: response.totalElements,
      totalPages: response.totalPages,
      currentPage: response.number,
      pageSize: response.size,
    },
    loading: false,
  })),
  on(AlertsActions.loadAlertRulesFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),

  // Create Alert Rule
  on(AlertsActions.createAlertRule, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(AlertsActions.createAlertRuleSuccess, (state, { rule }) => ({
    ...state,
    alertRules: [...state.alertRules, rule],
    loading: false,
  })),
  on(AlertsActions.createAlertRuleFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),

  // Update Alert Rule
  on(AlertsActions.updateAlertRule, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(AlertsActions.updateAlertRuleSuccess, (state, { rule }) => ({
    ...state,
    alertRules: state.alertRules.map((r) => (r.id === rule.id ? rule : r)),
    loading: false,
  })),
  on(AlertsActions.updateAlertRuleFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),

  // Delete Alert Rule
  on(AlertsActions.deleteAlertRule, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(AlertsActions.deleteAlertRuleSuccess, (state, { id }) => ({
    ...state,
    alertRules: state.alertRules.filter((r) => r.id !== id),
    loading: false,
  })),
  on(AlertsActions.deleteAlertRuleFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),

  // Load Recommendations
  on(AlertsActions.loadRecommendations, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(AlertsActions.loadRecommendationsSuccess, (state, { response }) => ({
    ...state,
    recommendations: response.recommendations,
    loading: false,
  })),
  on(AlertsActions.loadRecommendationsFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),

  // Filters
  on(AlertsActions.setAlertsFilters, (state, { filters }) => ({
    ...state,
    filters,
  })),

  // Clear Error
  on(AlertsActions.clearAlertsError, (state) => ({
    ...state,
    error: null,
  }))
);
