import { createAction, props } from '@ngrx/store';

// Alert Interfaces
export interface Alert {
  id: string;
  tenantId: string;
  sensorId: string;
  sensorName: string;
  ruleId: string;
  ruleName: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  status: 'NEW' | 'ACKNOWLEDGED' | 'RESOLVED' | 'DISMISSED';
  message: string;
  details: string;
  threshold: number;
  actualValue: number;
  detectedAt: string;
  acknowledgedAt?: string;
  acknowledgedBy?: string;
  resolvedAt?: string;
  resolvedBy?: string;
  dismissedAt?: string;
  dismissedBy?: string;
}

export interface AlertRule {
  id: string;
  tenantId: string;
  name: string;
  description: string;
  sensorId?: string;
  sensorName?: string;
  conditionType: 'THRESHOLD' | 'ANOMALY' | 'PATTERN';
  threshold?: number;
  operator?: 'GT' | 'LT' | 'EQ' | 'GTE' | 'LTE';
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  enabled: boolean;
  notificationChannels: ('EMAIL' | 'SMS' | 'WEBHOOK' | 'IN_APP')[];
  cooldownMinutes: number;
  createdAt: string;
  updatedAt: string;
}

export interface Recommendation {
  id: string;
  tenantId: string;
  sensorId?: string;
  sensorName?: string;
  type: 'EFFICIENCY' | 'MAINTENANCE' | 'COST_SAVING' | 'PEAK_REDUCTION';
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  title: string;
  description: string;
  actionSteps: string[];
  estimatedSavings: {
    kwh: number;
    percentage: number;
    cost: number;
  };
  implementationEffort: 'LOW' | 'MEDIUM' | 'HIGH';
  status: 'NEW' | 'IN_PROGRESS' | 'COMPLETED' | 'DISMISSED';
  detectedAt: string;
  completedAt?: string;
}

export interface AlertsFilters {
  tenantId?: string;
  sensorId?: string;
  severity?: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  status?: 'NEW' | 'ACKNOWLEDGED' | 'RESOLVED' | 'DISMISSED';
  from?: string;
  to?: string;
}

export interface AlertsResponse {
  content: Alert[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}

export interface AlertRulesResponse {
  content: AlertRule[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}

export interface RecommendationsResponse {
  recommendations: Recommendation[];
  total: number;
}

// Alert Actions
export const loadAlerts = createAction(
  '[Alerts] Load Alerts',
  props<{ page: number; size: number; filters?: AlertsFilters }>()
);

export const loadAlertsSuccess = createAction(
  '[Alerts] Load Alerts Success',
  props<{ response: AlertsResponse }>()
);

export const loadAlertsFailure = createAction(
  '[Alerts] Load Alerts Failure',
  props<{ error: string }>()
);

// Single Alert
export const loadAlertById = createAction(
  '[Alerts] Load Alert By ID',
  props<{ id: string }>()
);

export const loadAlertByIdSuccess = createAction(
  '[Alerts] Load Alert By ID Success',
  props<{ alert: Alert }>()
);

export const loadAlertByIdFailure = createAction(
  '[Alerts] Load Alert By ID Failure',
  props<{ error: string }>()
);

// Alert Actions (acknowledge, resolve, dismiss)
export const acknowledgeAlert = createAction(
  '[Alerts] Acknowledge Alert',
  props<{ id: string }>()
);

export const acknowledgeAlertSuccess = createAction(
  '[Alerts] Acknowledge Alert Success',
  props<{ alert: Alert }>()
);

export const acknowledgeAlertFailure = createAction(
  '[Alerts] Acknowledge Alert Failure',
  props<{ error: string }>()
);

export const resolveAlert = createAction(
  '[Alerts] Resolve Alert',
  props<{ id: string }>()
);

export const resolveAlertSuccess = createAction(
  '[Alerts] Resolve Alert Success',
  props<{ alert: Alert }>()
);

export const resolveAlertFailure = createAction(
  '[Alerts] Resolve Alert Failure',
  props<{ error: string }>()
);

export const dismissAlert = createAction(
  '[Alerts] Dismiss Alert',
  props<{ id: string }>()
);

export const dismissAlertSuccess = createAction(
  '[Alerts] Dismiss Alert Success',
  props<{ alert: Alert }>()
);

export const dismissAlertFailure = createAction(
  '[Alerts] Dismiss Alert Failure',
  props<{ error: string }>()
);

// Alert Rules Actions
export const loadAlertRules = createAction(
  '[Alerts] Load Alert Rules',
  props<{ page: number; size: number; tenantId: string }>()
);

export const loadAlertRulesSuccess = createAction(
  '[Alerts] Load Alert Rules Success',
  props<{ response: AlertRulesResponse }>()
);

export const loadAlertRulesFailure = createAction(
  '[Alerts] Load Alert Rules Failure',
  props<{ error: string }>()
);

export const createAlertRule = createAction(
  '[Alerts] Create Alert Rule',
  props<{ rule: Partial<AlertRule> }>()
);

export const createAlertRuleSuccess = createAction(
  '[Alerts] Create Alert Rule Success',
  props<{ rule: AlertRule }>()
);

export const createAlertRuleFailure = createAction(
  '[Alerts] Create Alert Rule Failure',
  props<{ error: string }>()
);

export const updateAlertRule = createAction(
  '[Alerts] Update Alert Rule',
  props<{ id: string; rule: Partial<AlertRule> }>()
);

export const updateAlertRuleSuccess = createAction(
  '[Alerts] Update Alert Rule Success',
  props<{ rule: AlertRule }>()
);

export const updateAlertRuleFailure = createAction(
  '[Alerts] Update Alert Rule Failure',
  props<{ error: string }>()
);

export const deleteAlertRule = createAction(
  '[Alerts] Delete Alert Rule',
  props<{ id: string }>()
);

export const deleteAlertRuleSuccess = createAction(
  '[Alerts] Delete Alert Rule Success',
  props<{ id: string }>()
);

export const deleteAlertRuleFailure = createAction(
  '[Alerts] Delete Alert Rule Failure',
  props<{ error: string }>()
);

// Recommendations Actions
export const loadRecommendations = createAction(
  '[Alerts] Load Recommendations',
  props<{ tenantId: string; priority?: string; status?: string }>()
);

export const loadRecommendationsSuccess = createAction(
  '[Alerts] Load Recommendations Success',
  props<{ response: RecommendationsResponse }>()
);

export const loadRecommendationsFailure = createAction(
  '[Alerts] Load Recommendations Failure',
  props<{ error: string }>()
);

// Filters
export const setAlertsFilters = createAction(
  '[Alerts] Set Filters',
  props<{ filters: AlertsFilters }>()
);

export const clearAlertsError = createAction('[Alerts] Clear Error');
