import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { map, catchError, exhaustMap, tap } from 'rxjs/operators';
import * as AlertsActions from './alerts.actions';
import { AlertsService } from '../services/alerts.service';
import { NotificationService } from '../../../core/services/notification.service';

@Injectable()
export class AlertsEffects {
  private actions$ = inject(Actions);
  private alertsService = inject(AlertsService);
  private notificationService = inject(NotificationService);

  loadAlerts$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AlertsActions.loadAlerts),
      exhaustMap(({ page, size, filters }) =>
        this.alertsService.getAlerts({ page, size }, filters).pipe(
          map((response) => AlertsActions.loadAlertsSuccess({ response })),
          catchError((error) =>
            of(AlertsActions.loadAlertsFailure({ error: error.message }))
          )
        )
      )
    )
  );

  loadAlertById$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AlertsActions.loadAlertById),
      exhaustMap(({ id }) =>
        this.alertsService.getAlertById(id).pipe(
          map((alert) => AlertsActions.loadAlertByIdSuccess({ alert })),
          catchError((error) =>
            of(AlertsActions.loadAlertByIdFailure({ error: error.message }))
          )
        )
      )
    )
  );

  acknowledgeAlert$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AlertsActions.acknowledgeAlert),
      exhaustMap(({ id }) =>
        this.alertsService.acknowledgeAlert(id).pipe(
          map((alert) => AlertsActions.acknowledgeAlertSuccess({ alert })),
          catchError((error) =>
            of(AlertsActions.acknowledgeAlertFailure({ error: error.message }))
          )
        )
      )
    )
  );

  resolveAlert$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AlertsActions.resolveAlert),
      exhaustMap(({ id }) =>
        this.alertsService.resolveAlert(id).pipe(
          map((alert) => AlertsActions.resolveAlertSuccess({ alert })),
          catchError((error) =>
            of(AlertsActions.resolveAlertFailure({ error: error.message }))
          )
        )
      )
    )
  );

  dismissAlert$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AlertsActions.dismissAlert),
      exhaustMap(({ id }) =>
        this.alertsService.dismissAlert(id).pipe(
          map((alert) => AlertsActions.dismissAlertSuccess({ alert })),
          catchError((error) =>
            of(AlertsActions.dismissAlertFailure({ error: error.message }))
          )
        )
      )
    )
  );

  loadAlertRules$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AlertsActions.loadAlertRules),
      exhaustMap(({ page, size, tenantId }) =>
        this.alertsService.getAlertRules({ page, size }, tenantId).pipe(
          map((response) => AlertsActions.loadAlertRulesSuccess({ response })),
          catchError((error) =>
            of(AlertsActions.loadAlertRulesFailure({ error: error.message }))
          )
        )
      )
    )
  );

  createAlertRule$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AlertsActions.createAlertRule),
      exhaustMap(({ rule }) =>
        this.alertsService.createAlertRule(rule).pipe(
          map((rule) => AlertsActions.createAlertRuleSuccess({ rule })),
          catchError((error) =>
            of(AlertsActions.createAlertRuleFailure({ error: error.message }))
          )
        )
      )
    )
  );

  updateAlertRule$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AlertsActions.updateAlertRule),
      exhaustMap(({ id, rule }) =>
        this.alertsService.updateAlertRule(id, rule).pipe(
          map((rule) => AlertsActions.updateAlertRuleSuccess({ rule })),
          catchError((error) =>
            of(AlertsActions.updateAlertRuleFailure({ error: error.message }))
          )
        )
      )
    )
  );

  deleteAlertRule$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AlertsActions.deleteAlertRule),
      exhaustMap(({ id }) =>
        this.alertsService.deleteAlertRule(id).pipe(
          map(() => AlertsActions.deleteAlertRuleSuccess({ id })),
          catchError((error) =>
            of(AlertsActions.deleteAlertRuleFailure({ error: error.message }))
          )
        )
      )
    )
  );

  loadRecommendations$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AlertsActions.loadRecommendations),
      exhaustMap(({ tenantId, priority, status }) =>
        this.alertsService.getRecommendations(tenantId, priority, status).pipe(
          map((response) => AlertsActions.loadRecommendationsSuccess({ response })),
          catchError((error) =>
            of(AlertsActions.loadRecommendationsFailure({ error: error.message }))
          )
        )
      )
    )
  );

  // Success notifications
  acknowledgeSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AlertsActions.acknowledgeAlertSuccess),
        tap(() => this.notificationService.success('Alert acknowledged successfully'))
      ),
    { dispatch: false }
  );

  resolveSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AlertsActions.resolveAlertSuccess),
        tap(() => this.notificationService.success('Alert resolved successfully'))
      ),
    { dispatch: false }
  );

  dismissSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AlertsActions.dismissAlertSuccess),
        tap(() => this.notificationService.success('Alert dismissed successfully'))
      ),
    { dispatch: false }
  );

  createRuleSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AlertsActions.createAlertRuleSuccess),
        tap(() => this.notificationService.success('Alert rule created successfully'))
      ),
    { dispatch: false }
  );

  updateRuleSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AlertsActions.updateAlertRuleSuccess),
        tap(() => this.notificationService.success('Alert rule updated successfully'))
      ),
    { dispatch: false }
  );

  deleteRuleSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AlertsActions.deleteAlertRuleSuccess),
        tap(() => this.notificationService.success('Alert rule deleted successfully'))
      ),
    { dispatch: false }
  );

  // Error notifications
  loadFailure$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(
          AlertsActions.loadAlertsFailure,
          AlertsActions.loadAlertByIdFailure,
          AlertsActions.acknowledgeAlertFailure,
          AlertsActions.resolveAlertFailure,
          AlertsActions.dismissAlertFailure,
          AlertsActions.loadAlertRulesFailure,
          AlertsActions.createAlertRuleFailure,
          AlertsActions.updateAlertRuleFailure,
          AlertsActions.deleteAlertRuleFailure,
          AlertsActions.loadRecommendationsFailure
        ),
        tap(({ error }) => this.notificationService.error(error))
      ),
    { dispatch: false }
  );
}
