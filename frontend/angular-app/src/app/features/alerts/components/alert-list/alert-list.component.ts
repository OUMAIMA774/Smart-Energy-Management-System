import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Store } from '@ngrx/store';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatChipsModule } from '@angular/material/chips';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatInputModule } from '@angular/material/input';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatBadgeModule } from '@angular/material/badge';
import { TranslateModule } from '@ngx-translate/core';
import * as AlertsActions from '../../store/alerts.actions';
import * as AlertsSelectors from '../../store/alerts.selectors';
import { Alert, AlertsFilters } from '../../store/alerts.actions';
import { AuthService } from '../../../../core/services/auth.service';

@Component({
  selector: 'app-alert-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatTableModule,
    MatPaginatorModule,
    MatFormFieldModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatChipsModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatInputModule,
    MatTooltipModule,
    MatBadgeModule,
    TranslateModule,
  ],
  template: `
    <div class="alert-list-container">
      <mat-card>
        <mat-card-header>
          <mat-card-title>
            <div class="header-title">
              <span>{{ 'alerts.title' | translate }}</span>
              <mat-chip *ngIf="newAlertsCount$ | async as count" class="new-badge">
                {{ count }} {{ 'alerts.new' | translate }}
              </mat-chip>
            </div>
          </mat-card-title>
        </mat-card-header>

        <mat-card-content>
          <!-- Filters -->
          <div class="filters">
            <mat-form-field appearance="outline">
              <mat-label>{{ 'alerts.severity' | translate }}</mat-label>
              <mat-select [(ngModel)]="filters.severity" (selectionChange)="applyFilters()">
                <mat-option [value]="undefined">{{ 'common.all' | translate }}</mat-option>
                <mat-option value="LOW">{{ 'alerts.severity.low' | translate }}</mat-option>
                <mat-option value="MEDIUM">{{ 'alerts.severity.medium' | translate }}</mat-option>
                <mat-option value="HIGH">{{ 'alerts.severity.high' | translate }}</mat-option>
                <mat-option value="CRITICAL">{{ 'alerts.severity.critical' | translate }}</mat-option>
              </mat-select>
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>{{ 'alerts.status' | translate }}</mat-label>
              <mat-select [(ngModel)]="filters.status" (selectionChange)="applyFilters()">
                <mat-option [value]="undefined">{{ 'common.all' | translate }}</mat-option>
                <mat-option value="NEW">{{ 'alerts.status.new' | translate }}</mat-option>
                <mat-option value="ACKNOWLEDGED">{{ 'alerts.status.acknowledged' | translate }}</mat-option>
                <mat-option value="RESOLVED">{{ 'alerts.status.resolved' | translate }}</mat-option>
                <mat-option value="DISMISSED">{{ 'alerts.status.dismissed' | translate }}</mat-option>
              </mat-select>
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>{{ 'alerts.dateFrom' | translate }}</mat-label>
              <input matInput [matDatepicker]="pickerFrom" [(ngModel)]="filters.from" />
              <mat-datepicker-toggle matSuffix [for]="pickerFrom"></mat-datepicker-toggle>
              <mat-datepicker #pickerFrom></mat-datepicker>
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>{{ 'alerts.dateTo' | translate }}</mat-label>
              <input matInput [matDatepicker]="pickerTo" [(ngModel)]="filters.to" />
              <mat-datepicker-toggle matSuffix [for]="pickerTo"></mat-datepicker-toggle>
              <mat-datepicker #pickerTo></mat-datepicker>
            </mat-form-field>

            <button mat-raised-button color="primary" (click)="applyFilters()">
              <mat-icon>filter_list</mat-icon>
              {{ 'common.filter' | translate }}
            </button>

            <button mat-raised-button (click)="clearFilters()">
              <mat-icon>clear</mat-icon>
              {{ 'common.clearFilters' | translate }}
            </button>

            <button mat-icon-button (click)="loadAlerts()" matTooltip="{{ 'common.refresh' | translate }}">
              <mat-icon>refresh</mat-icon>
            </button>
          </div>

          <!-- Loading -->
          <div *ngIf="loading$ | async" class="loading">
            <mat-spinner diameter="50"></mat-spinner>
          </div>

          <!-- Alerts Table -->
          <div *ngIf="(loading$ | async) === false" class="table-container">
            <table mat-table [dataSource]="(alerts$ | async) || []">
              <!-- Severity Column -->
              <ng-container matColumnDef="severity">
                <th mat-header-cell *matHeaderCellDef>{{ 'alerts.severity' | translate }}</th>
                <td mat-cell *matCellDef="let alert">
                  <mat-chip [class]="getSeverityClass(alert.severity)">
                    {{ 'alerts.severity.' + alert.severity.toLowerCase() | translate }}
                  </mat-chip>
                </td>
              </ng-container>

              <!-- Sensor Column -->
              <ng-container matColumnDef="sensor">
                <th mat-header-cell *matHeaderCellDef>{{ 'alerts.sensor' | translate }}</th>
                <td mat-cell *matCellDef="let alert">{{ alert.sensorName }}</td>
              </ng-container>

              <!-- Message Column -->
              <ng-container matColumnDef="message">
                <th mat-header-cell *matHeaderCellDef>{{ 'alerts.message' | translate }}</th>
                <td mat-cell *matCellDef="let alert">{{ alert.message }}</td>
              </ng-container>

              <!-- Status Column -->
              <ng-container matColumnDef="status">
                <th mat-header-cell *matHeaderCellDef>{{ 'common.status' | translate }}</th>
                <td mat-cell *matCellDef="let alert">
                  <mat-chip [class]="getStatusClass(alert.status)">
                    {{ 'alerts.status.' + alert.status.toLowerCase() | translate }}
                  </mat-chip>
                </td>
              </ng-container>

              <!-- Detected At Column -->
              <ng-container matColumnDef="detectedAt">
                <th mat-header-cell *matHeaderCellDef>{{ 'alerts.detectedAt' | translate }}</th>
                <td mat-cell *matCellDef="let alert">{{ alert.detectedAt | date: 'short' }}</td>
              </ng-container>

              <!-- Actions Column -->
              <ng-container matColumnDef="actions">
                <th mat-header-cell *matHeaderCellDef>{{ 'common.actions' | translate }}</th>
                <td mat-cell *matCellDef="let alert">
                  <button
                    mat-icon-button
                    (click)="viewAlert(alert)"
                    matTooltip="{{ 'common.view' | translate }}"
                  >
                    <mat-icon>visibility</mat-icon>
                  </button>
                  <button
                    *ngIf="alert.status === 'NEW'"
                    mat-icon-button
                    color="primary"
                    (click)="acknowledgeAlert(alert.id); $event.stopPropagation()"
                    matTooltip="{{ 'alerts.acknowledge' | translate }}"
                  >
                    <mat-icon>check_circle</mat-icon>
                  </button>
                  <button
                    *ngIf="alert.status === 'NEW' || alert.status === 'ACKNOWLEDGED'"
                    mat-icon-button
                    color="accent"
                    (click)="resolveAlert(alert.id); $event.stopPropagation()"
                    matTooltip="{{ 'alerts.resolve' | translate }}"
                  >
                    <mat-icon>done_all</mat-icon>
                  </button>
                  <button
                    *ngIf="alert.status === 'NEW'"
                    mat-icon-button
                    (click)="dismissAlert(alert.id); $event.stopPropagation()"
                    matTooltip="{{ 'alerts.dismiss' | translate }}"
                  >
                    <mat-icon>cancel</mat-icon>
                  </button>
                </td>
              </ng-container>

              <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
              <tr mat-row *matRowDef="let row; columns: displayedColumns" class="alert-row"></tr>
            </table>
          </div>

          <!-- Paginator -->
          <mat-paginator
            *ngIf="pagination$ | async as pagination"
            [length]="pagination.totalElements"
            [pageSize]="pagination.pageSize"
            [pageIndex]="pagination.currentPage"
            [pageSizeOptions]="[5, 10, 25, 50]"
            (page)="onPageChange($event)"
          ></mat-paginator>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [
    `
      .alert-list-container {
        padding: 24px;
      }

      mat-card-header {
        margin-bottom: 24px;
      }

      .header-title {
        display: flex;
        align-items: center;
        gap: 16px;
      }

      .new-badge {
        background-color: #f44336 !important;
        color: white !important;
      }

      .filters {
        display: flex;
        gap: 16px;
        margin-bottom: 24px;
        flex-wrap: wrap;
        align-items: center;
      }

      .filters mat-form-field {
        flex: 1;
        min-width: 150px;
      }

      .loading {
        display: flex;
        justify-content: center;
        align-items: center;
        padding: 48px;
      }

      .table-container {
        overflow-x: auto;
      }

      table {
        width: 100%;
      }

      .alert-row {
        cursor: pointer;
      }

      .alert-row:hover {
        background-color: #f5f5f5;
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
        .alert-list-container {
          padding: 16px;
        }

        .filters {
          flex-direction: column;
        }

        .filters mat-form-field {
          width: 100%;
        }
      }
    `,
  ],
})
export class AlertListComponent implements OnInit, OnDestroy {
  private store = inject(Store);
  private router = inject(Router);
  private authService = inject(AuthService);
  private destroy$ = new Subject<void>();

  alerts$ = this.store.select(AlertsSelectors.selectAlerts);
  loading$ = this.store.select(AlertsSelectors.selectAlertsLoading);
  pagination$ = this.store.select(AlertsSelectors.selectAlertsPagination);
  newAlertsCount$ = this.store.select(AlertsSelectors.selectNewAlertsCount);

  displayedColumns = ['severity', 'sensor', 'message', 'status', 'detectedAt', 'actions'];
  filters: AlertsFilters = {};
  currentPage = 0;
  pageSize = 10;

  ngOnInit(): void {
    this.authService.getCurrentUser().subscribe((user) => {
      if (user?.tenantId) {
        this.filters.tenantId = user.tenantId;
        this.loadAlerts();
      }
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadAlerts(): void {
    this.store.dispatch(
      AlertsActions.loadAlerts({
        page: this.currentPage,
        size: this.pageSize,
        filters: this.filters,
      })
    );
  }

  applyFilters(): void {
    this.currentPage = 0;
    this.store.dispatch(AlertsActions.setAlertsFilters({ filters: this.filters }));
    this.loadAlerts();
  }

  clearFilters(): void {
    const tenantId = this.filters.tenantId;
    this.filters = { tenantId };
    this.applyFilters();
  }

  onPageChange(event: PageEvent): void {
    this.currentPage = event.pageIndex;
    this.pageSize = event.pageSize;
    this.loadAlerts();
  }

  viewAlert(alert: Alert): void {
    this.router.navigate(['/alerts', alert.id]);
  }

  acknowledgeAlert(id: string): void {
    this.store.dispatch(AlertsActions.acknowledgeAlert({ id }));
  }

  resolveAlert(id: string): void {
    this.store.dispatch(AlertsActions.resolveAlert({ id }));
  }

  dismissAlert(id: string): void {
    this.store.dispatch(AlertsActions.dismissAlert({ id }));
  }

  getSeverityClass(severity: string): string {
    return `chip-${severity.toLowerCase()}`;
  }

  getStatusClass(status: string): string {
    return `chip-${status.toLowerCase()}`;
  }
}
