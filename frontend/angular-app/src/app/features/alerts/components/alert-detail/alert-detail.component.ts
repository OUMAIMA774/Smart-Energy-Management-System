import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { Subject } from 'rxjs';
import { takeUntil, filter } from 'rxjs/operators';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatChipsModule } from '@angular/material/chips';
import { MatDividerModule } from '@angular/material/divider';
import { MatListModule } from '@angular/material/list';
import { TranslateModule } from '@ngx-translate/core';
import * as AlertsActions from '../../store/alerts.actions';
import * as AlertsSelectors from '../../store/alerts.selectors';

@Component({
  selector: 'app-alert-detail',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatChipsModule,
    MatDividerModule,
    MatListModule,
    TranslateModule,
  ],
  template: `
    <div class="alert-detail-container">
      <div *ngIf="loading$ | async" class="loading">
        <mat-spinner diameter="50"></mat-spinner>
      </div>

      <mat-card *ngIf="(loading$ | async) === false && (selectedAlert$ | async) as alert">
        <mat-card-header>
          <mat-card-title>
            <div class="header-title">
              <button mat-icon-button (click)="goBack()">
                <mat-icon>arrow_back</mat-icon>
              </button>
              <span>{{ 'alerts.alertDetail' | translate }}</span>
            </div>
          </mat-card-title>
        </mat-card-header>

        <mat-card-content>
          <!-- Alert Info -->
          <div class="alert-info">
            <div class="info-row">
              <span class="label">{{ 'alerts.severity' | translate }}:</span>
              <mat-chip [class]="getSeverityClass(alert.severity)">
                {{ 'alerts.severity.' + alert.severity.toLowerCase() | translate }}
              </mat-chip>
            </div>

            <div class="info-row">
              <span class="label">{{ 'common.status' | translate }}:</span>
              <mat-chip [class]="getStatusClass(alert.status)">
                {{ 'alerts.status.' + alert.status.toLowerCase() | translate }}
              </mat-chip>
            </div>

            <mat-divider></mat-divider>

            <div class="info-row">
              <span class="label">{{ 'alerts.sensor' | translate }}:</span>
              <span class="value">{{ alert.sensorName }} ({{ alert.sensorId }})</span>
            </div>

            <div class="info-row">
              <span class="label">{{ 'alerts.rule' | translate }}:</span>
              <span class="value">{{ alert.ruleName }}</span>
            </div>

            <mat-divider></mat-divider>

            <div class="info-row">
              <span class="label">{{ 'alerts.message' | translate }}:</span>
              <span class="value">{{ alert.message }}</span>
            </div>

            <div class="info-row" *ngIf="alert.details">
              <span class="label">{{ 'alerts.details' | translate }}:</span>
              <span class="value">{{ alert.details }}</span>
            </div>

            <mat-divider></mat-divider>

            <div class="info-row">
              <span class="label">{{ 'alerts.threshold' | translate }}:</span>
              <span class="value">{{ alert.threshold }} kWh</span>
            </div>

            <div class="info-row">
              <span class="label">{{ 'alerts.actualValue' | translate }}:</span>
              <span class="value alert-value">{{ alert.actualValue }} kWh</span>
            </div>

            <mat-divider></mat-divider>

            <div class="info-row">
              <span class="label">{{ 'alerts.detectedAt' | translate }}:</span>
              <span class="value">{{ alert.detectedAt | date: 'medium' }}</span>
            </div>

            <div class="info-row" *ngIf="alert.acknowledgedAt">
              <span class="label">{{ 'alerts.acknowledgedAt' | translate }}:</span>
              <span class="value">
                {{ alert.acknowledgedAt | date: 'medium' }}
                <span *ngIf="alert.acknowledgedBy"> by {{ alert.acknowledgedBy }}</span>
              </span>
            </div>

            <div class="info-row" *ngIf="alert.resolvedAt">
              <span class="label">{{ 'alerts.resolvedAt' | translate }}:</span>
              <span class="value">
                {{ alert.resolvedAt | date: 'medium' }}
                <span *ngIf="alert.resolvedBy"> by {{ alert.resolvedBy }}</span>
              </span>
            </div>

            <div class="info-row" *ngIf="alert.dismissedAt">
              <span class="label">{{ 'alerts.dismissedAt' | translate }}:</span>
              <span class="value">
                {{ alert.dismissedAt | date: 'medium' }}
                <span *ngIf="alert.dismissedBy"> by {{ alert.dismissedBy }}</span>
              </span>
            </div>
          </div>
        </mat-card-content>

        <mat-card-actions>
          <button
            *ngIf="alert.status === 'NEW'"
            mat-raised-button
            color="primary"
            (click)="acknowledgeAlert()"
          >
            <mat-icon>check_circle</mat-icon>
            {{ 'alerts.acknowledge' | translate }}
          </button>

          <button
            *ngIf="alert.status === 'NEW' || alert.status === 'ACKNOWLEDGED'"
            mat-raised-button
            color="accent"
            (click)="resolveAlert()"
          >
            <mat-icon>done_all</mat-icon>
            {{ 'alerts.resolve' | translate }}
          </button>

          <button
            *ngIf="alert.status === 'NEW'"
            mat-raised-button
            (click)="dismissAlert()"
          >
            <mat-icon>cancel</mat-icon>
            {{ 'alerts.dismiss' | translate }}
          </button>

          <button mat-button (click)="goBack()">
            <mat-icon>arrow_back</mat-icon>
            {{ 'common.back' | translate }}
          </button>
        </mat-card-actions>
      </mat-card>
    </div>
  `,
  styles: [
    `
      .alert-detail-container {
        padding: 24px;
        max-width: 800px;
        margin: 0 auto;
      }

      .loading {
        display: flex;
        justify-content: center;
        align-items: center;
        padding: 48px;
      }

      .header-title {
        display: flex;
        align-items: center;
        gap: 8px;
      }

      mat-card-content {
        padding: 24px 0;
      }

      .alert-info {
        display: flex;
        flex-direction: column;
        gap: 16px;
      }

      .info-row {
        display: flex;
        align-items: flex-start;
        gap: 16px;
      }

      .label {
        font-weight: 500;
        min-width: 150px;
        color: #757575;
      }

      .value {
        flex: 1;
        color: #212121;
      }

      .alert-value {
        font-weight: 600;
        color: #f44336;
      }

      mat-divider {
        margin: 8px 0;
      }

      mat-card-actions {
        display: flex;
        gap: 12px;
        padding: 16px;
        flex-wrap: wrap;
      }

      .chip-critical {
        background-color: #f44336 !important;
        color: white !important;
      }

      .chip-high {
        background-color: #ff9800 !important;
        color: white !important;
      }

      .chip-medium {
        background-color: #ffc107 !important;
        color: rgba(0, 0, 0, 0.87) !important;
      }

      .chip-low {
        background-color: #4caf50 !important;
        color: white !important;
      }

      .chip-new {
        background-color: #2196f3 !important;
        color: white !important;
      }

      .chip-acknowledged {
        background-color: #ff9800 !important;
        color: white !important;
      }

      .chip-resolved {
        background-color: #4caf50 !important;
        color: white !important;
      }

      .chip-dismissed {
        background-color: #9e9e9e !important;
        color: white !important;
      }

      @media (max-width: 768px) {
        .alert-detail-container {
          padding: 16px;
        }

        .info-row {
          flex-direction: column;
          gap: 4px;
        }

        .label {
          min-width: auto;
        }

        mat-card-actions {
          flex-direction: column;
        }

        mat-card-actions button {
          width: 100%;
        }
      }
    `,
  ],
})
export class AlertDetailComponent implements OnInit, OnDestroy {
  private store = inject(Store);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private destroy$ = new Subject<void>();

  selectedAlert$ = this.store.select(AlertsSelectors.selectSelectedAlert);
  loading$ = this.store.select(AlertsSelectors.selectAlertsLoading);
  alertId: string | null = null;

  ngOnInit(): void {
    this.route.paramMap.pipe(takeUntil(this.destroy$)).subscribe((params) => {
      const id = params.get('id');
      if (id) {
        this.alertId = id;
        this.store.dispatch(AlertsActions.loadAlertById({ id }));
      }
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  acknowledgeAlert(): void {
    if (this.alertId) {
      this.store.dispatch(AlertsActions.acknowledgeAlert({ id: this.alertId }));
    }
  }

  resolveAlert(): void {
    if (this.alertId) {
      this.store.dispatch(AlertsActions.resolveAlert({ id: this.alertId }));
    }
  }

  dismissAlert(): void {
    if (this.alertId) {
      this.store.dispatch(AlertsActions.dismissAlert({ id: this.alertId }));
    }
  }

  goBack(): void {
    this.router.navigate(['/alerts']);
  }

  getSeverityClass(severity: string): string {
    return `chip-${severity.toLowerCase()}`;
  }

  getStatusClass(status: string): string {
    return `chip-${status.toLowerCase()}`;
  }
}
