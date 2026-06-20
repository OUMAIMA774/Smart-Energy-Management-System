import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { map, catchError, exhaustMap, tap } from 'rxjs/operators';
import * as SensorsActions from './sensors.actions';
import { SensorsService } from '../services/sensors.service';
import { NotificationService } from '../../../core/services/notification.service';
import { Router } from '@angular/router';

@Injectable()
export class SensorsEffects {
  private actions$ = inject(Actions);
  private sensorsService = inject(SensorsService);
  private notificationService = inject(NotificationService);
  private router = inject(Router);

  loadSensors$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SensorsActions.loadSensors),
      exhaustMap(({ pagination, filters }) =>
        this.sensorsService.getSensors(pagination, filters).pipe(
          map((response) => SensorsActions.loadSensorsSuccess({ response })),
          catchError((error) =>
            of(SensorsActions.loadSensorsFailure({ error: error.message }))
          )
        )
      )
    )
  );

  loadSensor$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SensorsActions.loadSensor),
      exhaustMap(({ id }) =>
        this.sensorsService.getSensor(id).pipe(
          map((sensor) => SensorsActions.loadSensorSuccess({ sensor })),
          catchError((error) =>
            of(SensorsActions.loadSensorFailure({ error: error.message }))
          )
        )
      )
    )
  );

  createSensor$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SensorsActions.createSensor),
      exhaustMap(({ sensor }) =>
        this.sensorsService.createSensor(sensor).pipe(
          map((createdSensor) => SensorsActions.createSensorSuccess({ sensor: createdSensor })),
          catchError((error) =>
            of(SensorsActions.createSensorFailure({ error: error.message }))
          )
        )
      )
    )
  );

  createSensorSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SensorsActions.createSensorSuccess),
        tap(() => {
          this.notificationService.success('sensors.createSuccess');
          this.router.navigate(['/sensors']);
        })
      ),
    { dispatch: false }
  );

  updateSensor$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SensorsActions.updateSensor),
      exhaustMap(({ id, sensor }) =>
        this.sensorsService.updateSensor(id, sensor).pipe(
          map((updatedSensor) => SensorsActions.updateSensorSuccess({ sensor: updatedSensor })),
          catchError((error) =>
            of(SensorsActions.updateSensorFailure({ error: error.message }))
          )
        )
      )
    )
  );

  updateSensorSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SensorsActions.updateSensorSuccess),
        tap(() => {
          this.notificationService.success('sensors.updateSuccess');
          this.router.navigate(['/sensors']);
        })
      ),
    { dispatch: false }
  );

  deleteSensor$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SensorsActions.deleteSensor),
      exhaustMap(({ id }) =>
        this.sensorsService.deleteSensor(id).pipe(
          map(() => SensorsActions.deleteSensorSuccess({ id })),
          catchError((error) =>
            of(SensorsActions.deleteSensorFailure({ error: error.message }))
          )
        )
      )
    )
  );

  deleteSensorSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SensorsActions.deleteSensorSuccess),
        tap(() => {
          this.notificationService.success('sensors.deleteSuccess');
        })
      ),
    { dispatch: false }
  );

  loadFailure$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(
          SensorsActions.loadSensorsFailure,
          SensorsActions.loadSensorFailure,
          SensorsActions.createSensorFailure,
          SensorsActions.updateSensorFailure,
          SensorsActions.deleteSensorFailure
        ),
        tap(({ error }) => {
          this.notificationService.error(error);
        })
      ),
    { dispatch: false }
  );
}
