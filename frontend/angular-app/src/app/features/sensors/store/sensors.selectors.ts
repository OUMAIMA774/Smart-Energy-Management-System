import { createFeatureSelector, createSelector } from '@ngrx/store';
import { SensorsState } from './sensors.reducer';

export const selectSensorsState = createFeatureSelector<SensorsState>('sensors');

export const selectSensors = createSelector(
  selectSensorsState,
  (state) => state.sensors
);

export const selectSelectedSensor = createSelector(
  selectSensorsState,
  (state) => state.selectedSensor
);

export const selectSensorsLoading = createSelector(
  selectSensorsState,
  (state) => state.loading
);

export const selectSensorsActionLoading = createSelector(
  selectSensorsState,
  (state) => state.actionLoading
);

export const selectSensorsError = createSelector(
  selectSensorsState,
  (state) => state.error
);

export const selectSensorsFilters = createSelector(
  selectSensorsState,
  (state) => state.filters
);

export const selectSensorsPagination = createSelector(
  selectSensorsState,
  (state) => state.pagination
);

export const selectTotalElements = createSelector(
  selectSensorsState,
  (state) => state.totalElements
);

export const selectTotalPages = createSelector(
  selectSensorsState,
  (state) => state.totalPages
);

export const selectCurrentPage = createSelector(
  selectSensorsState,
  (state) => state.currentPage
);

export const selectPageSize = createSelector(
  selectSensorsState,
  (state) => state.pageSize
);

export const selectActiveSensorsCount = createSelector(
  selectSensors,
  (sensors) => sensors.filter((s) => s.status === 'ACTIVE').length
);

export const selectInactiveSensorsCount = createSelector(
  selectSensors,
  (sensors) => sensors.filter((s) => s.status === 'INACTIVE').length
);

export const selectErrorSensorsCount = createSelector(
  selectSensors,
  (sensors) => sensors.filter((s) => s.status === 'ERROR').length
);
