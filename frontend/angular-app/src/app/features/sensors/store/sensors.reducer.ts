import { createReducer, on } from '@ngrx/store';
import * as SensorsActions from './sensors.actions';
import { Sensor, SensorFilters, PaginationParams } from './sensors.actions';

export interface SensorsState {
  sensors: Sensor[];
  selectedSensor: Sensor | null;
  totalElements: number;
  totalPages: number;
  currentPage: number;
  pageSize: number;
  filters: SensorFilters;
  pagination: PaginationParams;
  loading: boolean;
  error: string | null;
  actionLoading: boolean; // For create/update/delete operations
}

export const initialState: SensorsState = {
  sensors: [],
  selectedSensor: null,
  totalElements: 0,
  totalPages: 0,
  currentPage: 0,
  pageSize: 10,
  filters: {},
  pagination: { page: 0, size: 10, sort: 'createdAt', direction: 'desc' },
  loading: false,
  error: null,
  actionLoading: false,
};

export const sensorsReducer = createReducer(
  initialState,

  // Load sensors
  on(SensorsActions.loadSensors, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(SensorsActions.loadSensorsSuccess, (state, { response }) => ({
    ...state,
    sensors: response.content,
    totalElements: response.totalElements,
    totalPages: response.totalPages,
    currentPage: response.number,
    pageSize: response.size,
    loading: false,
  })),
  on(SensorsActions.loadSensorsFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),

  // Load single sensor
  on(SensorsActions.loadSensor, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(SensorsActions.loadSensorSuccess, (state, { sensor }) => ({
    ...state,
    selectedSensor: sensor,
    loading: false,
  })),
  on(SensorsActions.loadSensorFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),

  // Create sensor
  on(SensorsActions.createSensor, (state) => ({
    ...state,
    actionLoading: true,
    error: null,
  })),
  on(SensorsActions.createSensorSuccess, (state, { sensor }) => ({
    ...state,
    sensors: [sensor, ...state.sensors],
    totalElements: state.totalElements + 1,
    actionLoading: false,
  })),
  on(SensorsActions.createSensorFailure, (state, { error }) => ({
    ...state,
    actionLoading: false,
    error,
  })),

  // Update sensor
  on(SensorsActions.updateSensor, (state) => ({
    ...state,
    actionLoading: true,
    error: null,
  })),
  on(SensorsActions.updateSensorSuccess, (state, { sensor }) => ({
    ...state,
    sensors: state.sensors.map((s) => (s.id === sensor.id ? sensor : s)),
    selectedSensor: state.selectedSensor?.id === sensor.id ? sensor : state.selectedSensor,
    actionLoading: false,
  })),
  on(SensorsActions.updateSensorFailure, (state, { error }) => ({
    ...state,
    actionLoading: false,
    error,
  })),

  // Delete sensor
  on(SensorsActions.deleteSensor, (state) => ({
    ...state,
    actionLoading: true,
    error: null,
  })),
  on(SensorsActions.deleteSensorSuccess, (state, { id }) => ({
    ...state,
    sensors: state.sensors.filter((s) => s.id !== id),
    totalElements: state.totalElements - 1,
    actionLoading: false,
  })),
  on(SensorsActions.deleteSensorFailure, (state, { error }) => ({
    ...state,
    actionLoading: false,
    error,
  })),

  // Set filters
  on(SensorsActions.setSensorFilters, (state, { filters }) => ({
    ...state,
    filters,
    pagination: { ...state.pagination, page: 0 }, // Reset to first page on filter change
  })),

  // Set pagination
  on(SensorsActions.setSensorPagination, (state, { pagination }) => ({
    ...state,
    pagination,
  })),

  // Clear error
  on(SensorsActions.clearSensorError, (state) => ({
    ...state,
    error: null,
  })),

  // Clear selected sensor
  on(SensorsActions.clearSelectedSensor, (state) => ({
    ...state,
    selectedSensor: null,
  }))
);
