import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { Store } from '@ngrx/store';
import { Subject } from 'rxjs';
import { takeUntil, filter } from 'rxjs/operators';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatListModule } from '@angular/material/list';
import { MatDividerModule } from '@angular/material/divider';
import { TranslateModule } from '@ngx-translate/core';
import * as SensorsActions from '../../store/sensors.actions';
import * as SensorsSelectors from '../../store/sensors.selectors';
import { Sensor } from '../../store/sensors.actions';

@Component({
  selector: 'app-sensor-detail',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatProgressSpinnerModule,
    MatListModule,
    MatDividerModule,
    TranslateModule,
  ],
  template: `
    <div class="sensor-detail-container">
      <!-- Loading -->
      <div *ngIf="loading$ | async" class="loading">
        <mat-spinner diameter="50"></mat-spinner>
      </div>

      <!-- Sensor Details -->
      <mat-card *ngIf="sensor && (loading$ | async) === false">
        <mat-card-header>
          <mat-card-title>{{ sensor.name }}</mat-card-title>
          <div class="header-actions">
            <button mat-stroked-button [routerLink]="['/sensors', sensor.id, 'edit']">
              <mat-icon>edit</mat-icon>
              {{ 'common.edit' | translate }}
            </button>
            <button mat-stroked-button color="warn" (click)="onDelete()">
              <mat-icon>delete</mat-icon>
              {{ 'common.delete' | translate }}
            </button>
            <button mat-stroked-button [routerLink]="['/sensors']">
              <mat-icon>arrow_back</mat-icon>
              {{ 'common.back' | translate }}
            </button>
          </div>
        </mat-card-header>

        <mat-card-content>
          <!-- Status and Type Chips -->
          <div class="chips-container">
            <mat-chip [ngClass]="'type-' + sensor.type.toLowerCase()">
              <mat-icon>category</mat-icon>
              {{ 'sensors.types.' + sensor.type.toLowerCase() | translate }}
            </mat-chip>
            <mat-chip [ngClass]="'status-' + sensor.status.toLowerCase()">
              <mat-icon>{{ getStatusIcon(sensor.status) }}</mat-icon>
              {{ 'sensors.statuses.' + sensor.status.toLowerCase() | translate }}
            </mat-chip>
          </div>

          <mat-divider></mat-divider>

          <!-- Basic Information -->
          <div class="info-section">
            <h3>{{ 'sensors.basicInformation' | translate }}</h3>
            <mat-list>
              <mat-list-item>
                <mat-icon matListItemIcon>sensors</mat-icon>
                <div matListItemTitle>{{ 'sensors.name' | translate }}</div>
                <div matListItemLine>{{ sensor.name }}</div>
              </mat-list-item>

              <mat-list-item>
                <mat-icon matListItemIcon>location_on</mat-icon>
                <div matListItemTitle>{{ 'sensors.location' | translate }}</div>
                <div matListItemLine>{{ sensor.location }}</div>
              </mat-list-item>

              <mat-list-item>
                <mat-icon matListItemIcon>business</mat-icon>
                <div matListItemTitle>{{ 'sensors.tenantId' | translate }}</div>
                <div matListItemLine>{{ sensor.tenantId }}</div>
              </mat-list-item>

              <mat-list-item>
                <mat-icon matListItemIcon>calendar_today</mat-icon>
                <div matListItemTitle>{{ 'common.createdAt' | translate }}</div>
                <div matListItemLine>{{ sensor.createdAt | date: 'medium' }}</div>
              </mat-list-item>

              <mat-list-item>
                <mat-icon matListItemIcon>update</mat-icon>
                <div matListItemTitle>{{ 'common.updatedAt' | translate }}</div>
                <div matListItemLine>{{ sensor.updatedAt | date: 'medium' }}</div>
              </mat-list-item>
            </mat-list>
          </div>

          <!-- Metadata Section -->
          <div class="info-section" *ngIf="sensor.metadata && hasMetadata(sensor.metadata)">
            <mat-divider></mat-divider>
            <h3>{{ 'sensors.metadata' | translate }}</h3>
            <mat-list>
              <mat-list-item *ngIf="sensor.metadata.manufacturer">
                <mat-icon matListItemIcon>factory</mat-icon>
                <div matListItemTitle>{{ 'sensors.manufacturer' | translate }}</div>
                <div matListItemLine>{{ sensor.metadata.manufacturer }}</div>
              </mat-list-item>

              <mat-list-item *ngIf="sensor.metadata.model">
                <mat-icon matListItemIcon>inventory_2</mat-icon>
                <div matListItemTitle>{{ 'sensors.model' | translate }}</div>
                <div matListItemLine>{{ sensor.metadata.model }}</div>
              </mat-list-item>

              <mat-list-item *ngIf="sensor.metadata.serialNumber">
                <mat-icon matListItemIcon>confirmation_number</mat-icon>
                <div matListItemTitle>{{ 'sensors.serialNumber' | translate }}</div>
                <div matListItemLine>{{ sensor.metadata.serialNumber }}</div>
              </mat-list-item>

              <mat-list-item *ngIf="sensor.metadata.installationDate">
                <mat-icon matListItemIcon>build</mat-icon>
                <div matListItemTitle>{{ 'sensors.installationDate' | translate }}</div>
                <div matListItemLine>{{ sensor.metadata.installationDate | date: 'mediumDate' }}</div>
              </mat-list-item>

              <mat-list-item *ngIf="sensor.metadata.calibrationDate">
                <mat-icon matListItemIcon>tune</mat-icon>
                <div matListItemTitle>{{ 'sensors.calibrationDate' | translate }}</div>
                <div matListItemLine>{{ sensor.metadata.calibrationDate | date: 'mediumDate' }}</div>
              </mat-list-item>
            </mat-list>
          </div>

          <!-- Sensor ID Card -->
          <div class="info-section">
            <mat-divider></mat-divider>
            <h3>{{ 'sensors.technicalDetails' | translate }}</h3>
            <div class="id-card">
              <mat-icon>fingerprint</mat-icon>
              <div>
                <span class="id-label">{{ 'sensors.sensorId' | translate }}</span>
                <span class="id-value">{{ sensor.id }}</span>
              </div>
            </div>
          </div>
        </mat-card-content>
      </mat-card>

      <!-- Error State -->
      <mat-card *ngIf="!sensor && (loading$ | async) === false && (error$ | async)">
        <mat-card-content>
          <div class="error-state">
            <mat-icon>error_outline</mat-icon>
            <p>{{ error$ | async }}</p>
            <button mat-raised-button color="primary" [routerLink]="['/sensors']">
              {{ 'common.backToList' | translate }}
            </button>
          </div>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [
    `
      .sensor-detail-container {
        padding: 24px;
        max-width: 1000px;
        margin: 0 auto;
      }

      mat-card-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 24px;
      }

      .header-actions {
        display: flex;
        gap: 8px;
        margin-left: auto;
      }

      .loading {
        display: flex;
        justify-content: center;
        align-items: center;
        padding: 48px;
      }

      .chips-container {
        display: flex;
        gap: 12px;
        margin-bottom: 24px;
        flex-wrap: wrap;
      }

      mat-chip {
        font-size: 14px;
        font-weight: 500;
        display: flex;
        align-items: center;
        gap: 8px;
      }

      mat-chip mat-icon {
        font-size: 18px;
        width: 18px;
        height: 18px;
      }

      .type-electricity {
        background-color: #fff3e0;
        color: #e65100;
      }

      .type-water {
        background-color: #e3f2fd;
        color: #0277bd;
      }

      .type-gas {
        background-color: #f3e5f5;
        color: #6a1b9a;
      }

      .type-temperature {
        background-color: #ffebee;
        color: #c62828;
      }

      .status-active {
        background-color: #e8f5e9;
        color: #2e7d32;
      }

      .status-inactive {
        background-color: #fafafa;
        color: #616161;
      }

      .status-maintenance {
        background-color: #fff3e0;
        color: #f57c00;
      }

      .status-error {
        background-color: #ffebee;
        color: #c62828;
      }

      .info-section {
        margin: 24px 0;
      }

      .info-section h3 {
        font-size: 18px;
        font-weight: 500;
        margin: 16px 0;
        color: #424242;
      }

      mat-list {
        padding: 0;
      }

      mat-list-item {
        height: auto !important;
        min-height: 64px;
        padding: 12px 0;
      }

      [matListItemIcon] {
        color: #757575;
      }

      [matListItemTitle] {
        font-weight: 500;
        color: #757575;
        font-size: 14px;
      }

      [matListItemLine] {
        font-size: 16px;
        color: #212121;
        margin-top: 4px;
      }

      .id-card {
        display: flex;
        align-items: center;
        gap: 16px;
        padding: 16px;
        background-color: #f5f5f5;
        border-radius: 8px;
        margin-top: 16px;
      }

      .id-card mat-icon {
        font-size: 32px;
        width: 32px;
        height: 32px;
        color: #757575;
      }

      .id-card > div {
        display: flex;
        flex-direction: column;
      }

      .id-label {
        font-size: 12px;
        color: #757575;
        margin-bottom: 4px;
      }

      .id-value {
        font-family: 'Courier New', monospace;
        font-size: 14px;
        color: #212121;
        word-break: break-all;
      }

      .error-state {
        text-align: center;
        padding: 48px;
        color: #757575;
      }

      .error-state mat-icon {
        font-size: 64px;
        width: 64px;
        height: 64px;
        margin-bottom: 16px;
        color: #f44336;
      }

      .error-state p {
        margin-bottom: 24px;
        font-size: 16px;
      }

      @media (max-width: 768px) {
        .sensor-detail-container {
          padding: 16px;
        }

        mat-card-header {
          flex-direction: column;
          align-items: flex-start;
        }

        .header-actions {
          margin-left: 0;
          margin-top: 16px;
          flex-wrap: wrap;
          width: 100%;
        }

        .header-actions button {
          flex: 1;
          min-width: auto;
        }

        .chips-container {
          flex-direction: column;
        }

        mat-chip {
          width: 100%;
          justify-content: center;
        }
      }
    `,
  ],
})
export class SensorDetailComponent implements OnInit, OnDestroy {
  private store = inject(Store);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private destroy$ = new Subject<void>();

  sensor: Sensor | null = null;
  loading$ = this.store.select(SensorsSelectors.selectSensorsLoading);
  error$ = this.store.select(SensorsSelectors.selectSensorsError);

  ngOnInit(): void {
    this.route.params.pipe(takeUntil(this.destroy$)).subscribe((params) => {
      const id = params['id'];
      if (id) {
        this.store.dispatch(SensorsActions.loadSensor({ id }));
      }
    });

    this.store
      .select(SensorsSelectors.selectSelectedSensor)
      .pipe(
        takeUntil(this.destroy$),
        filter((sensor) => !!sensor)
      )
      .subscribe((sensor) => {
        this.sensor = sensor;
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    this.store.dispatch(SensorsActions.clearSelectedSensor());
  }

  getStatusIcon(status: string): string {
    switch (status) {
      case 'ACTIVE':
        return 'check_circle';
      case 'INACTIVE':
        return 'cancel';
      case 'MAINTENANCE':
        return 'build';
      case 'ERROR':
        return 'error';
      default:
        return 'help';
    }
  }

  hasMetadata(metadata: any): boolean {
    return (
      metadata &&
      (metadata.manufacturer ||
        metadata.model ||
        metadata.serialNumber ||
        metadata.installationDate ||
        metadata.calibrationDate)
    );
  }

  onDelete(): void {
    if (this.sensor && confirm(`Are you sure you want to delete sensor "${this.sensor.name}"?`)) {
      this.store.dispatch(SensorsActions.deleteSensor({ id: this.sensor.id }));
      setTimeout(() => {
        this.router.navigate(['/sensors']);
      }, 500);
    }
  }
}
