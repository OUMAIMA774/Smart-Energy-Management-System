import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of, forkJoin } from 'rxjs';
import { map, catchError, exhaustMap, tap } from 'rxjs/operators';
import { DashboardService } from '../services/dashboard.service';
import { NotificationService } from '../../../core/services/notification.service';
import * as DashboardActions from './dashboard.actions';

@Injectable()
export class DashboardEffects {
  private actions$ = inject(Actions);
  private dashboardService = inject(DashboardService);
  private notificationService = inject(NotificationService);

  loadKPIs$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DashboardActions.loadDashboardKPIs),
      exhaustMap(({ tenantId, period }) =>
        this.dashboardService.getDashboardKPIs(tenantId, period || '30d').pipe(
          map((kpis) => DashboardActions.loadDashboardKPIsSuccess({ kpis })),
          catchError((error) =>
            of(DashboardActions.loadDashboardKPIsFailure({ 
              error: error.message || 'Failed to load KPIs' 
            }))
          )
        )
      )
    )
  );

  loadConsumptionData$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DashboardActions.loadConsumptionData),
      exhaustMap(({ tenantId, from, to, granularity }) =>
        this.dashboardService.getConsumptionData(tenantId, from, to, granularity).pipe(
          map((chartData) => DashboardActions.loadConsumptionDataSuccess({ chartData })),
          catchError((error) =>
            of(DashboardActions.loadConsumptionDataFailure({ 
              error: error.message || 'Failed to load consumption data' 
            }))
          )
        )
      )
    )
  );

  loadRecentAlerts$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DashboardActions.loadRecentAlerts),
      exhaustMap(({ tenantId, limit }) =>
        this.dashboardService.getRecentAlerts(tenantId, limit || 10).pipe(
          map((alerts) => DashboardActions.loadRecentAlertsSuccess({ alerts })),
          catchError((error) =>
            of(DashboardActions.loadRecentAlertsFailure({ 
              error: error.message || 'Failed to load alerts' 
            }))
          )
        )
      )
    )
  );

  refreshDashboard$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DashboardActions.refreshDashboard),
      exhaustMap(({ tenantId }) => {
        const now = new Date();
        const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

        return forkJoin({
          kpis: this.dashboardService.getDashboardKPIs(tenantId, '7d'),
          chartData: this.dashboardService.getConsumptionData(tenantId, sevenDaysAgo, now, 'daily'),
          alerts: this.dashboardService.getRecentAlerts(tenantId, 10)
        }).pipe(
          exhaustMap(({ kpis, chartData, alerts }) => [
            DashboardActions.loadDashboardKPIsSuccess({ kpis }),
            DashboardActions.loadConsumptionDataSuccess({ chartData }),
            DashboardActions.loadRecentAlertsSuccess({ alerts })
          ]),
          catchError((error) => [
            DashboardActions.loadDashboardKPIsFailure({ 
              error: error.message || 'Failed to refresh dashboard' 
            })
          ])
        );
      })
    )
  );

  loadFailure$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(
          DashboardActions.loadDashboardKPIsFailure,
          DashboardActions.loadConsumptionDataFailure,
          DashboardActions.loadRecentAlertsFailure
        ),
        tap(({ error }) => {
          this.notificationService.error(error);
        })
      ),
    { dispatch: false }
  );
}
