// Common API Response Models

export interface ApiResponse<T> {
  data: T;
  message?: string;
  timestamp: Date;
}

export interface PagedResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
  first: boolean;
  last: boolean;
}

export interface ApiError {
  error: string;
  message: string;
  status: number;
  timestamp: Date;
  path?: string;
  details?: Record<string, any>;
}

// Filter and Query Models

export interface DateRange {
  from: Date;
  to: Date;
}

export interface PaginationParams {
  page: number;
  size: number;
  sort?: string;
  direction?: 'asc' | 'desc';
}

export interface AlertFilter {
  tenantId?: number;
  sensorId?: number;
  status?: string;
  severity?: string;
  from?: Date;
  to?: Date;
}

export interface SensorFilter {
  tenantId?: number;
  type?: string;
  status?: string;
  search?: string;
}

export interface AnalyticsFilter {
  tenantId: string;
  sensorId?: number;
  from: Date;
  to: Date;
  granularity?: string;
}

// Chart Data Models

export interface ChartDataPoint {
  label: string;
  value: number;
  timestamp?: Date;
}

export interface ChartDataset {
  label: string;
  data: number[];
  backgroundColor?: string | string[];
  borderColor?: string;
  borderWidth?: number;
}

export interface ChartConfig {
  labels: string[];
  datasets: ChartDataset[];
  options?: any;
}

// Form Models

export interface LoginForm {
  email: string;
  password: string;
}

export interface RegisterForm {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  tenantId: string;
}

export interface SensorForm {
  name: string;
  type: string;
  location: string;
  status: string;
  tenantId: string;
  unit: string;
  minValue?: number;
  maxValue?: number;
  description?: string;
  installationDate?: Date;
}

export interface AlertRuleForm {
  tenantId: string;
  sensorId?: number;
  name: string;
  description?: string;
  conditionType: string;
  threshold?: number;
  severity: string;
  enabled: boolean;
  notificationChannels: string[];
  cooldownMinutes: number;
}

export interface TenantForm {
  name: string;
  contactEmail: string;
  phoneNumber?: string;
  address?: string;
  enabled: boolean;
}

export interface UserForm {
  email: string;
  firstName: string;
  lastName: string;
  password?: string;
  roles: string[];
  tenantId: string;
  enabled: boolean;
}

// Dashboard Models

export interface DashboardKPI {
  label: string;
  value: number;
  unit: string;
  change?: number;
  changeType?: 'increase' | 'decrease';
  icon?: string;
}

export interface DashboardSummary {
  totalConsumption: DashboardKPI;
  averageConsumption: DashboardKPI;
  peakConsumption: DashboardKPI;
  activeSensors: DashboardKPI;
  activeAlerts: DashboardKPI;
  efficiencyScore: DashboardKPI;
}

// Export Models

export interface ExportRequest {
  format: 'pdf' | 'csv' | 'excel';
  data: any;
  filename: string;
  columns?: string[];
}

// WebSocket Models

export interface WebSocketMessage<T> {
  type: string;
  payload: T;
  timestamp: Date;
}

export interface SensorDataUpdate {
  sensorId: number;
  value: number;
  timestamp: Date;
}

export interface AlertNotification {
  alertId: number;
  severity: string;
  message: string;
  timestamp: Date;
}
