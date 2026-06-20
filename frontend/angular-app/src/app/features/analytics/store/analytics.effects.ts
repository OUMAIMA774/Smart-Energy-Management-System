import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { map, catchError, exhaustMap, tap } from 'rxjs/operators';
import * as AnalyticsActions from './analytics.actions';
import { AnalyticsService } from '../services/analytics.service';
import { NotificationService } from '../../../core/services/notification.service';

@Injectable()
export class AnalyticsEffects {
  private actions$ = inject(Actions);
  private analyticsService = inject(AnalyticsService);
  private notificationService = inject(NotificationService);

  loadConsumptionData$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AnalyticsActions.loadConsumptionData),
      exhaustMap(({ filters }) =>
        this.analyticsService.getConsumptionData(filters).pipe(
          map((response) => AnalyticsActions.loadConsumptionDataSuccess({ response })),
          catchError((error) =>
            of(AnalyticsActions.loadConsumptionDataFailure({ error: error.message }))
          )
        )
      )
    )
  );

  loadTrends$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AnalyticsActions.loadTrends),
      exhaustMap(({ tenantId, period, sensorId }) =>
        this.analyticsService.getTrends(tenantId, period, sensorId).pipe(
          map((response) => AnalyticsActions.loadTrendsSuccess({ response })),
          catchError((error) =>
            of(AnalyticsActions.loadTrendsFailure({ error: error.message }))
          )
        )
      )
    )
  );

  loadComparison$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AnalyticsActions.loadComparison),
      exhaustMap(({ sensorIds, from, to }) =>
        this.analyticsService.getComparison(sensorIds, from, to).pipe(
          map((response) => AnalyticsActions.loadComparisonSuccess({ response })),
          catchError((error) =>
            of(AnalyticsActions.loadComparisonFailure({ error: error.message }))
          )
        )
      )
    )
  );

  loadKPIs$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AnalyticsActions.loadKPIs),
      exhaustMap(({ tenantId, sensorId, period }) =>
        this.analyticsService.getKPIs(tenantId, sensorId, period).pipe(
          map((kpis) => AnalyticsActions.loadKPIsSuccess({ kpis })),
          catchError((error) =>
            of(AnalyticsActions.loadKPIsFailure({ error: error.message }))
          )
        )
      )
    )
  );

  loadFailure$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(
          AnalyticsActions.loadConsumptionDataFailure,
          AnalyticsActions.loadTrendsFailure,
          AnalyticsActions.loadComparisonFailure,
          AnalyticsActions.loadKPIsFailure
        ),
        tap(({ error }) => {
          this.notificationService.error(error);
        })
      ),
    { dispatch: false }
  );
}
