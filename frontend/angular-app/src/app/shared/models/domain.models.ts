// User and Authentication Models
export enum UserRole {
  ADMIN = 'ADMIN',
  MANAGER = 'MANAGER',
  ANALYST = 'ANALYST',
  VIEWER = 'VIEWER'
}

export interface User {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  roles: UserRole[];
  tenantId: string;
  enabled: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// Tenant Models
export interface Tenant {
  id: number;
  name: string;
  contactEmail: string;
  phoneNumber?: string;
  address?: string;
  enabled: boolean;
  createdAt: Date;
  updatedAt: Date;
  sensorCount?: number;
  userCount?: number;
}

// Sensor Models
export enum SensorType {
  ELECTRICITY = 'ELECTRICITY',
  GAS = 'GAS',
  WATER = 'WATER',
  TEMPERATURE = 'TEMPERATURE',
  HUMIDITY = 'HUMIDITY'
}

export enum SensorStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  MAINTENANCE = 'MAINTENANCE',
  ERROR = 'ERROR'
}

export interface Sensor {
  id: number;
  name: string;
  type: SensorType;
  location: string;
  status: SensorStatus;
  tenantId: string;
  unit: string;
  minValue?: number;
  maxValue?: number;
  description?: string;
  installationDate?: Date;
  lastMaintenanceDate?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface SensorReading {
  id: number;
  sensorId: number;
  tenantId: string;
  value: number;
  unit: string;
  timestamp: Date;
  metadata?: Record<string, any>;
}

// Alert Models
export enum AlertSeverity {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL'
}

export enum AlertStatus {
  NEW = 'NEW',
  ACKNOWLEDGED = 'ACKNOWLEDGED',
  RESOLVED = 'RESOLVED',
  DISMISSED = 'DISMISSED'
}

export enum RuleConditionType {
  THRESHOLD = 'THRESHOLD',
  ANOMALY = 'ANOMALY'
}

export enum NotificationChannel {
  EMAIL = 'EMAIL',
  SMS = 'SMS',
  WEBHOOK = 'WEBHOOK',
  IN_APP = 'IN_APP'
}

export interface Alert {
  id: number;
  tenantId: string;
  sensorId: number;
  ruleId: number;
  severity: AlertSeverity;
  status: AlertStatus;
  message: string;
  details?: string;
  value?: number;
  threshold?: number;
  createdAt: Date;
  acknowledgedAt?: Date;
  acknowledgedBy?: number;
  resolvedAt?: Date;
  resolvedBy?: number;
  dismissedAt?: Date;
  dismissedBy?: number;
}

export interface AlertRule {
  id: number;
  tenantId: string;
  sensorId?: number;
  name: string;
  description?: string;
  conditionType: RuleConditionType;
  threshold?: number;
  severity: AlertSeverity;
  enabled: boolean;
  notificationChannels: NotificationChannel[];
  cooldownMinutes: number;
  createdAt: Date;
  updatedAt: Date;
}

// Recommendation Models
export enum RecommendationPriority {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL'
}

export enum RecommendationStatus {
  NEW = 'NEW',
  REVIEWED = 'REVIEWED',
  IMPLEMENTED = 'IMPLEMENTED',
  DISMISSED = 'DISMISSED'
}

export interface OptimizationRecommendation {
  id: number;
  tenantId: string;
  sensorId?: number;
  title: string;
  description: string;
  actionSteps: string[];
  priority: RecommendationPriority;
  status: RecommendationStatus;
  estimatedSavingsKwh?: number;
  estimatedSavingsPercent?: number;
  estimatedSavingsCost?: number;
  createdAt: Date;
  updatedAt: Date;
}

// Analytics Models
export enum AggregationGranularity {
  HOURLY = 'HOURLY',
  DAILY = 'DAILY',
  WEEKLY = 'WEEKLY',
  MONTHLY = 'MONTHLY'
}

export interface EnergyAggregation {
  id: string;
  tenantId: string;
  sensorId: number;
  granularity: AggregationGranularity;
  periodStart: Date;
  periodEnd: Date;
  sum: number;
  average: number;
  min: number;
  max: number;
  count: number;
  unit: string;
}

export interface EnergyKPI {
  id: string;
  tenantId: string;
  sensorId?: number;
  totalConsumption: number;
  averageConsumption: number;
  peakConsumption: number;
  peakTimestamp?: Date;
  lowConsumption: number;
  lowTimestamp?: Date;
  efficiencyScore?: number;
  period: string;
  unit: string;
  calculatedAt: Date;
}

export interface Anomaly {
  id: string;
  tenantId: string;
  sensorId: number;
  timestamp: Date;
  value: number;
  expectedValue: number;
  deviation: number;
  zScore: number;
  severity: AlertSeverity;
  description: string;
  detectedAt: Date;
}

export interface ConsumptionTrend {
  period: string;
  value: number;
  timestamp: Date;
}

export interface SensorComparison {
  sensorId: number;
  sensorName: string;
  totalConsumption: number;
  averageConsumption: number;
  peakConsumption: number;
}
