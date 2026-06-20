import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Store } from '@ngrx/store';
import { Subject } from 'rxjs';
import { takeUntil, filter } from 'rxjs/operators';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { TranslateModule } from '@ngx-translate/core';
import * as SensorsActions from '../../store/sensors.actions';
import * as SensorsSelectors from '../../store/sensors.selectors';
import { Sensor } from '../../store/sensors.actions';
import { AuthService } from '../../../../core/services/auth.service';

@Component({
  selector: 'app-sensor-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    TranslateModule,
  ],
  template: `
    <div class="sensor-form-container">
      <mat-card>
        <mat-card-header>
          <mat-card-title>
            {{ isEditMode ? ('sensors.editSensor' | translate) : ('sensors.addSensor' | translate) }}
          </mat-card-title>
        </mat-card-header>

        <mat-card-content>
          <form [formGroup]="sensorForm" (ngSubmit)="onSubmit()">
            <!-- Name -->
            <mat-form-field appearance="outline">
              <mat-label>{{ 'sensors.name' | translate }}</mat-label>
              <input matInput formControlName="name" [placeholder]="'sensors.namePlaceholder' | translate" />
              <mat-error *ngIf="sensorForm.get('name')?.hasError('required')">
                {{ 'validation.required' | translate }}
              </mat-error>
              <mat-error *ngIf="sensorForm.get('name')?.hasError('minlength')">
                {{ 'validation.minLength' | translate: { min: 3 } }}
              </mat-error>
              <mat-error *ngIf="sensorForm.get('name')?.hasError('maxlength')">
                {{ 'validation.maxLength' | translate: { max: 100 } }}
              </mat-error>
            </mat-form-field>

            <!-- Type -->
            <mat-form-field appearance="outline">
              <mat-label>{{ 'sensors.type' | translate }}</mat-label>
              <mat-select formControlName="type">
                <mat-option value="ELECTRICITY">{{ 'sensors.types.electricity' | translate }}</mat-option>
                <mat-option value="WATER">{{ 'sensors.types.water' | translate }}</mat-option>
                <mat-option value="GAS">{{ 'sensors.types.gas' | translate }}</mat-option>
                <mat-option value="TEMPERATURE">{{ 'sensors.types.temperature' | translate }}</mat-option>
              </mat-select>
              <mat-error *ngIf="sensorForm.get('type')?.hasError('required')">
                {{ 'validation.required' | translate }}
              </mat-error>
            </mat-form-field>

            <!-- Status -->
            <mat-form-field appearance="outline">
              <mat-label>{{ 'sensors.status' | translate }}</mat-label>
              <mat-select formControlName="status">
                <mat-option value="ACTIVE">{{ 'sensors.statuses.active' | translate }}</mat-option>
                <mat-option value="INACTIVE">{{ 'sensors.statuses.inactive' | translate }}</mat-option>
                <mat-option value="MAINTENANCE">{{ 'sensors.statuses.maintenance' | translate }}</mat-option>
                <mat-option value="ERROR">{{ 'sensors.statuses.error' | translate }}</mat-option>
              </mat-select>
              <mat-error *ngIf="sensorForm.get('status')?.hasError('required')">
                {{ 'validation.required' | translate }}
              </mat-error>
            </mat-form-field>

            <!-- Location -->
            <mat-form-field appearance="outline">
              <mat-label>{{ 'sensors.location' | translate }}</mat-label>
              <input matInput formControlName="location" [placeholder]="'sensors.locationPlaceholder' | translate" />
              <mat-error *ngIf="sensorForm.get('location')?.hasError('required')">
                {{ 'validation.required' | translate }}
              </mat-error>
              <mat-error *ngIf="sensorForm.get('location')?.hasError('minlength')">
                {{ 'validation.minLength' | translate: { min: 3 } }}
              </mat-error>
            </mat-form-field>

            <!-- Metadata Section -->
            <div class="metadata-section">
              <h3>{{ 'sensors.metadata' | translate }}</h3>

              <mat-form-field appearance="outline">
                <mat-label>{{ 'sensors.manufacturer' | translate }}</mat-label>
                <input matInput formControlName="manufacturer" />
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>{{ 'sensors.model' | translate }}</mat-label>
                <input matInput formControlName="model" />
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>{{ 'sensors.serialNumber' | translate }}</mat-label>
                <input matInput formControlName="serialNumber" />
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>{{ 'sensors.installationDate' | translate }}</mat-label>
                <input matInput type="date" formControlName="installationDate" />
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>{{ 'sensors.calibrationDate' | translate }}</mat-label>
                <input matInput type="date" formControlName="calibrationDate" />
              </mat-form-field>
            </div>

            <!-- Actions -->
            <div class="form-actions">
              <button type="button" mat-stroked-button (click)="onCancel()">
                <mat-icon>cancel</mat-icon>
                {{ 'common.cancel' | translate }}
              </button>
              <button
                type="submit"
                mat-raised-button
                color="primary"
                [disabled]="sensorForm.invalid || (actionLoading$ | async)"
              >
                <mat-spinner *ngIf="actionLoading$ | async" diameter="20"></mat-spinner>
                <mat-icon *ngIf="!(actionLoading$ | async)">save</mat-icon>
                {{ 'common.save' | translate }}
              </button>
            </div>
          </form>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [
    `
      .sensor-form-container {
        padding: 24px;
        max-width: 800px;
        margin: 0 auto;
      }

      mat-card-header {
        margin-bottom: 24px;
      }

      form {
        display: flex;
        flex-direction: column;
        gap: 16px;
      }

      mat-form-field {
        width: 100%;
      }

      .metadata-section {
        margin-top: 24px;
        padding: 16px;
        background-color: #f5f5f5;
        border-radius: 8px;
      }

      .metadata-section h3 {
        margin: 0 0 16px 0;
        font-size: 16px;
        font-weight: 500;
        color: #424242;
      }

      .form-actions {
        display: flex;
        justify-content: flex-end;
        gap: 16px;
        margin-top: 24px;
      }

      .form-actions button {
        min-width: 120px;
      }

      mat-spinner {
        display: inline-block;
        margin-right: 8px;
      }

      @media (max-width: 768px) {
        .sensor-form-container {
          padding: 16px;
        }

        .form-actions {
          flex-direction: column-reverse;
        }

        .form-actions button {
          width: 100%;
        }
      }
    `,
  ],
})
export class SensorFormComponent implements OnInit, OnDestroy {
  private fb = inject(FormBuilder);
  private store = inject(Store);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private authService = inject(AuthService);
  private destroy$ = new Subject<void>();

  sensorForm!: FormGroup;
  isEditMode = false;
  sensorId: string | null = null;
  tenantId: string | null = null;

  actionLoading$ = this.store.select(SensorsSelectors.selectSensorsActionLoading);

  ngOnInit(): void {
    this.initializeForm();
    this.loadTenantId();
    this.checkEditMode();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    this.store.dispatch(SensorsActions.clearSelectedSensor());
  }

  initializeForm(): void {
    this.sensorForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(100)]],
      type: ['', Validators.required],
      status: ['ACTIVE', Validators.required],
      location: ['', [Validators.required, Validators.minLength(3)]],
      manufacturer: [''],
      model: [''],
      serialNumber: [''],
      installationDate: [''],
      calibrationDate: [''],
    });
  }

  loadTenantId(): void {
    this.authService
      .getCurrentUser()
      .pipe(
        takeUntil(this.destroy$),
        filter((user) => !!user)
      )
      .subscribe((user) => {
        this.tenantId = user?.tenantId ? String(user.tenantId) : null;
      });
  }

  checkEditMode(): void {
    this.route.params.pipe(takeUntil(this.destroy$)).subscribe((params) => {
      this.sensorId = params['id'];
      this.isEditMode = !!this.sensorId;

      if (this.isEditMode && this.sensorId) {
        this.store.dispatch(SensorsActions.loadSensor({ id: this.sensorId }));
        this.loadSensorData();
      }
    });
  }

  loadSensorData(): void {
    this.store
      .select(SensorsSelectors.selectSelectedSensor)
      .pipe(
        takeUntil(this.destroy$),
        filter((sensor) => !!sensor)
      )
      .subscribe((sensor) => {
        if (sensor) {
          this.patchFormWithSensor(sensor);
        }
      });
  }

  patchFormWithSensor(sensor: Sensor): void {
    this.sensorForm.patchValue({
      name: sensor.name,
      type: sensor.type,
      status: sensor.status,
      location: sensor.location,
      manufacturer: sensor.metadata?.manufacturer || '',
      model: sensor.metadata?.model || '',
      serialNumber: sensor.metadata?.serialNumber || '',
      installationDate: sensor.metadata?.installationDate
        ? this.formatDateForInput(sensor.metadata.installationDate)
        : '',
      calibrationDate: sensor.metadata?.calibrationDate
        ? this.formatDateForInput(sensor.metadata.calibrationDate)
        : '',
    });
  }

  formatDateForInput(dateString: string): string {
    const date = new Date(dateString);
    return date.toISOString().split('T')[0];
  }

  onSubmit(): void {
    if (this.sensorForm.invalid) {
      this.sensorForm.markAllAsTouched();
      return;
    }

    const formValue = this.sensorForm.value;
    const sensorData: Partial<Sensor> = {
      name: formValue.name,
      type: formValue.type,
      status: formValue.status,
      location: formValue.location,
      tenantId: this.tenantId ?? undefined,
      metadata: {
        manufacturer: formValue.manufacturer || undefined,
        model: formValue.model || undefined,
        serialNumber: formValue.serialNumber || undefined,
        installationDate: formValue.installationDate || undefined,
        calibrationDate: formValue.calibrationDate || undefined,
      },
    };

    if (this.isEditMode && this.sensorId) {
      this.store.dispatch(SensorsActions.updateSensor({ id: this.sensorId, sensor: sensorData }));
    } else {
      this.store.dispatch(SensorsActions.createSensor({ sensor: sensorData }));
    }
  }

  onCancel(): void {
    this.router.navigate(['/sensors']);
  }
}
