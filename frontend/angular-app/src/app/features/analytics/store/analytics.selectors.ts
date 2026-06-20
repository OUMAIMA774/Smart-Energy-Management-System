import { createFeatureSelector, createSelector } from '@ngrx/store';
import { AnalyticsState } from './analytics.reducer';

export const selectAnalyticsState = createFeatureSelector<AnalyticsState>('analytics');

export const selectConsumptionData = createSelector(
  selectAnalyticsState,
  (state) => state.consumptionData
);

export const selectTrends = createSelector(
  selectAnalyticsState,
  (state) => state.trends
);

export const selectComparison = createSelector(
  selectAnalyticsState,
  (state) => state.comparison
);

export const selectKPIs = createSelector(
  selectAnalyticsState,
  (state) => state.kpis
);

export const selectAnalyticsFilters = createSelector(
  selectAnalyticsState,
  (state) => state.filters
);

export const selectAnalyticsLoading = createSelector(
  selectAnalyticsState,
  (state) => state.loading
);

export const selectAnalyticsError = createSelector(
  selectAnalyticsState,
  (state) => state.error
);

export const selectTotalConsumption = createSelector(
  selectConsumptionData,
  (data) => data?.data.reduce((sum, item) => sum + item.value, 0) ?? 0
);

export const selectAverageConsumption = createSelector(
  selectConsumptionData,
  (data) => {
    if (!data || data.data.length === 0) return 0;
    const total = data.data.reduce((sum, item) => sum + item.value, 0);
    return total / data.data.length;
  }
);

export const selectPeakConsumption = createSelector(
  selectConsumptionData,
  (data) => {
    if (!data || data.data.length === 0) return 0;
    return Math.max(...data.data.map((item) => item.value));
  }
);
