import { createAction, props } from '@ngrx/store';

export interface DashboardKPI {
  totalConsumption: number;
  averageConsumption: number;
  peakConsumption: number;
  activeSensors: number;
  efficiency: number;
  period: string;
}

export interface ConsumptionDataPoint {
  timestamp: Date;
  value: number;
  sensorId?: number;
  sensorName?: string;
}

export interface ConsumptionChartData {
  labels: string[];
  datasets: {
    label: string;
    data: number[];
    borderColor?: string;
    backgroundColor?: string;
  }[];
}

export interface RecentAlert {
  id: number;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  message: string;
  sensorName: string;
  timestamp: Date;
  status: 'NEW' | 'ACKNOWLEDGED' | 'RESOLVED' | 'DISMISSED';
}

// Load Dashboard KPIs
export const loadDashboardKPIs = createAction(
  '[Dashboard] Load KPIs',
  props<{ tenantId: string; period?: string }>()
);

export const loadDashboardKPIsSuccess = createAction(
  '[Dashboard] Load KPIs Success',
  props<{ kpis: DashboardKPI }>()
);

export const loadDashboardKPIsFailure = createAction(
  '[Dashboard] Load KPIs Failure',
  props<{ error: string }>()
);

// Load Consumption Chart Data
export const loadConsumptionData = createAction(
  '[Dashboard] Load Consumption Data',
  props<{ tenantId: string; from: Date; to: Date; granularity: 'hourly' | 'daily' | 'weekly' | 'monthly' }>()
);

export const loadConsumptionDataSuccess = createAction(
  '[Dashboard] Load Consumption Data Success',
  props<{ chartData: ConsumptionChartData }>()
);

export const loadConsumptionDataFailure = createAction(
  '[Dashboard] Load Consumption Data Failure',
  props<{ error: string }>()
);

// Load Recent Alerts
export const loadRecentAlerts = createAction(
  '[Dashboard] Load Recent Alerts',
  props<{ tenantId: string; limit?: number }>()
);

export const loadRecentAlertsSuccess = createAction(
  '[Dashboard] Load Recent Alerts Success',
  props<{ alerts: RecentAlert[] }>()
);

export const loadRecentAlertsFailure = createAction(
  '[Dashboard] Load Recent Alerts Failure',
  props<{ error: string }>()
);

// Refresh Dashboard
export const refreshDashboard = createAction(
  '[Dashboard] Refresh Dashboard',
  props<{ tenantId: string }>()
);

// Clear Dashboard Error
export const clearDashboardError = createAction('[Dashboard] Clear Error');

// Set Auto Refresh
export const setAutoRefresh = createAction(
  '[Dashboard] Set Auto Refresh',
  props<{ enabled: boolean }>()
);
