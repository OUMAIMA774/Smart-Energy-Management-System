import { createAction, props } from '@ngrx/store';

export interface Sensor {
  id: string;
  name: string;
  type: 'ELECTRICITY' | 'WATER' | 'GAS' | 'TEMPERATURE';
  status: 'ACTIVE' | 'INACTIVE' | 'MAINTENANCE' | 'ERROR';
  location: string;
  tenantId: string;
  metadata?: {
    manufacturer?: string;
    model?: string;
    serialNumber?: string;
    installationDate?: string;
    calibrationDate?: string;
    [key: string]: any;
  };
  createdAt: string;
  updatedAt: string;
}

export interface SensorFilters {
  search?: string;
  type?: string;
  status?: string;
  tenantId?: string;
}

export interface PaginationParams {
  page: number;
  size: number;
  sort?: string;
  direction?: 'asc' | 'desc';
}

export interface SensorsResponse {
  content: Sensor[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}

// Load sensors with pagination and filters
export const loadSensors = createAction(
  '[Sensors] Load Sensors',
  props<{ pagination: PaginationParams; filters?: SensorFilters }>()
);

export const loadSensorsSuccess = createAction(
  '[Sensors] Load Sensors Success',
  props<{ response: SensorsResponse }>()
);

export const loadSensorsFailure = createAction(
  '[Sensors] Load Sensors Failure',
  props<{ error: string }>()
);

// Load single sensor
export const loadSensor = createAction(
  '[Sensors] Load Sensor',
  props<{ id: string }>()
);

export const loadSensorSuccess = createAction(
  '[Sensors] Load Sensor Success',
  props<{ sensor: Sensor }>()
);

export const loadSensorFailure = createAction(
  '[Sensors] Load Sensor Failure',
  props<{ error: string }>()
);

// Create sensor
export const createSensor = createAction(
  '[Sensors] Create Sensor',
  props<{ sensor: Partial<Sensor> }>()
);

export const createSensorSuccess = createAction(
  '[Sensors] Create Sensor Success',
  props<{ sensor: Sensor }>()
);

export const createSensorFailure = createAction(
  '[Sensors] Create Sensor Failure',
  props<{ error: string }>()
);

// Update sensor
export const updateSensor = createAction(
  '[Sensors] Update Sensor',
  props<{ id: string; sensor: Partial<Sensor> }>()
);

export const updateSensorSuccess = createAction(
  '[Sensors] Update Sensor Success',
  props<{ sensor: Sensor }>()
);

export const updateSensorFailure = createAction(
  '[Sensors] Update Sensor Failure',
  props<{ error: string }>()
);

// Delete sensor
export const deleteSensor = createAction(
  '[Sensors] Delete Sensor',
  props<{ id: string }>()
);

export const deleteSensorSuccess = createAction(
  '[Sensors] Delete Sensor Success',
  props<{ id: string }>()
);

export const deleteSensorFailure = createAction(
  '[Sensors] Delete Sensor Failure',
  props<{ error: string }>()
);

// Set filters
export const setSensorFilters = createAction(
  '[Sensors] Set Filters',
  props<{ filters: SensorFilters }>()
);

// Set pagination
export const setSensorPagination = createAction(
  '[Sensors] Set Pagination',
  props<{ pagination: PaginationParams }>()
);

// Clear errors
export const clearSensorError = createAction('[Sensors] Clear Error');

// Clear selected sensor
export const clearSelectedSensor = createAction('[Sensors] Clear Selected Sensor');
