import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Store } from '@ngrx/store';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatChipsModule } from '@angular/material/chips';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatCardModule } from '@angular/material/card';
import { TranslateModule } from '@ngx-translate/core';
import * as SensorsActions from '../../store/sensors.actions';
import * as SensorsSelectors from '../../store/sensors.selectors';
import { Sensor, SensorFilters } from '../../store/sensors.actions';

@Component({
  selector: 'app-sensor-list',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    FormsModule,
    MatTableModule,
    MatPaginatorModule,
    MatButtonModule,
    MatIconModule,
    MatInputModule,
    MatFormFieldModule,
    MatSelectModule,
    MatChipsModule,
    MatTooltipModule,
    MatProgressSpinnerModule,
    MatCardModule,
    TranslateModule,
  ],
  template: `
    <div class="sensor-list-container">
      <mat-card>
        <mat-card-header>
          <mat-card-title>{{ 'sensors.title' | translate }}</mat-card-title>
          <div class="header-actions">
            <button mat-raised-button color="primary" [routerLink]="['/sensors/new']">
              <mat-icon>add</mat-icon>
              {{ 'sensors.addSensor' | translate }}
            </button>
          </div>
        </mat-card-header>

        <mat-card-content>
          <!-- Filters -->
          <div class="filters">
            <mat-form-field appearance="outline">
              <mat-label>{{ 'common.search' | translate }}</mat-label>
              <input
                matInput
                [(ngModel)]="filters.search"
                (ngModelChange)="onFilterChange()"
                [placeholder]="'sensors.searchPlaceholder' | translate"
              />
              <mat-icon matSuffix>search</mat-icon>
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>{{ 'sensors.type' | translate }}</mat-label>
              <mat-select [(ngModel)]="filters.type" (ngModelChange)="onFilterChange()">
                <mat-option [value]="''">{{ 'common.all' | translate }}</mat-option>
                <mat-option value="ELECTRICITY">{{ 'sensors.types.electricity' | translate }}</mat-option>
                <mat-option value="WATER">{{ 'sensors.types.water' | translate }}</mat-option>
                <mat-option value="GAS">{{ 'sensors.types.gas' | translate }}</mat-option>
                <mat-option value="TEMPERATURE">{{ 'sensors.types.temperature' | translate }}</mat-option>
              </mat-select>
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>{{ 'sensors.status' | translate }}</mat-label>
              <mat-select [(ngModel)]="filters.status" (ngModelChange)="onFilterChange()">
                <mat-option [value]="''">{{ 'common.all' | translate }}</mat-option>
                <mat-option value="ACTIVE">{{ 'sensors.statuses.active' | translate }}</mat-option>
                <mat-option value="INACTIVE">{{ 'sensors.statuses.inactive' | translate }}</mat-option>
                <mat-option value="MAINTENANCE">{{ 'sensors.statuses.maintenance' | translate }}</mat-option>
                <mat-option value="ERROR">{{ 'sensors.statuses.error' | translate }}</mat-option>
              </mat-select>
            </mat-form-field>

            <button mat-stroked-button (click)="clearFilters()">
              <mat-icon>clear</mat-icon>
              {{ 'common.clearFilters' | translate }}
            </button>
          </div>

          <!-- Loading -->
          <div *ngIf="loading$ | async" class="loading">
            <mat-spinner diameter="50"></mat-spinner>
          </div>

          <!-- Table -->
          <div *ngIf="(loading$ | async) === false" class="table-container">
            <table mat-table [dataSource]="(sensors$ | async) ?? []" class="sensors-table">
              <!-- Name Column -->
              <ng-container matColumnDef="name">
                <th mat-header-cell *matHeaderCellDef>{{ 'sensors.name' | translate }}</th>
                <td mat-cell *matCellDef="let sensor">{{ sensor.name }}</td>
              </ng-container>

              <!-- Type Column -->
              <ng-container matColumnDef="type">
                <th mat-header-cell *matHeaderCellDef>{{ 'sensors.type' | translate }}</th>
                <td mat-cell *matCellDef="let sensor">
                  <mat-chip [ngClass]="'type-' + sensor.type.toLowerCase()">
                    {{ 'sensors.types.' + sensor.type.toLowerCase() | translate }}
                  </mat-chip>
                </td>
              </ng-container>

              <!-- Status Column -->
              <ng-container matColumnDef="status">
                <th mat-header-cell *matHeaderCellDef>{{ 'sensors.status' | translate }}</th>
                <td mat-cell *matCellDef="let sensor">
                  <mat-chip [ngClass]="'status-' + sensor.status.toLowerCase()">
                    {{ 'sensors.statuses.' + sensor.status.toLowerCase() | translate }}
                  </mat-chip>
                </td>
              </ng-container>

              <!-- Location Column -->
              <ng-container matColumnDef="location">
                <th mat-header-cell *matHeaderCellDef>{{ 'sensors.location' | translate }}</th>
                <td mat-cell *matCellDef="let sensor">{{ sensor.location }}</td>
              </ng-container>

              <!-- Created At Column -->
              <ng-container matColumnDef="createdAt">
                <th mat-header-cell *matHeaderCellDef>{{ 'common.createdAt' | translate }}</th>
                <td mat-cell *matCellDef="let sensor">{{ sensor.createdAt | date: 'short' }}</td>
              </ng-container>

              <!-- Actions Column -->
              <ng-container matColumnDef="actions">
                <th mat-header-cell *matHeaderCellDef>{{ 'common.actions' | translate }}</th>
                <td mat-cell *matCellDef="let sensor">
                  <button
                    mat-icon-button
                    [routerLink]="['/sensors', sensor.id]"
                    [matTooltip]="'common.view' | translate"
                  >
                    <mat-icon>visibility</mat-icon>
                  </button>
                  <button
                    mat-icon-button
                    [routerLink]="['/sensors', sensor.id, 'edit']"
                    [matTooltip]="'common.edit' | translate"
                  >
                    <mat-icon>edit</mat-icon>
                  </button>
                  <button
                    mat-icon-button
                    color="warn"
                    (click)="onDelete(sensor)"
                    [matTooltip]="'common.delete' | translate"
                  >
                    <mat-icon>delete</mat-icon>
                  </button>
                </td>
              </ng-container>

              <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
              <tr mat-row *matRowDef="let row; columns: displayedColumns"></tr>

              <!-- No data row -->
              <tr class="mat-row" *matNoDataRow>
                <td class="mat-cell" [attr.colspan]="displayedColumns.length">
                  <div class="no-data">
                    <mat-icon>sensors_off</mat-icon>
                    <p>{{ 'sensors.noSensors' | translate }}</p>
                  </div>
                </td>
              </tr>
            </table>

            <!-- Paginator -->
            <mat-paginator
              [length]="(totalElements$ | async) ?? 0"
              [pageSize]="(pageSize$ | async) ?? 10"
              [pageIndex]="(currentPage$ | async) ?? 0"
              [pageSizeOptions]="[5, 10, 25, 50]"
              (page)="onPageChange($event)"
              showFirstLastButtons
            >
            </mat-paginator>
          </div>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [
    `
      .sensor-list-container {
        padding: 24px;
      }

      mat-card-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 24px;
      }

      .header-actions {
        margin-left: auto;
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
        min-width: 200px;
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

      .sensors-table {
        width: 100%;
      }

      .sensors-table th {
        font-weight: 600;
      }

      mat-chip {
        font-size: 12px;
        font-weight: 500;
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

      .no-data {
        text-align: center;
        padding: 48px;
        color: #757575;
      }

      .no-data mat-icon {
        font-size: 64px;
        width: 64px;
        height: 64px;
        margin-bottom: 16px;
        opacity: 0.5;
      }

      @media (max-width: 768px) {
        .sensor-list-container {
          padding: 16px;
        }

        mat-card-header {
          flex-direction: column;
          align-items: flex-start;
        }

        .header-actions {
          margin-left: 0;
          margin-top: 16px;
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
export class SensorListComponent implements OnInit, OnDestroy {
  private store = inject(Store);
  private destroy$ = new Subject<void>();

  sensors$ = this.store.select(SensorsSelectors.selectSensors);
  loading$ = this.store.select(SensorsSelectors.selectSensorsLoading);
  totalElements$ = this.store.select(SensorsSelectors.selectTotalElements);
  currentPage$ = this.store.select(SensorsSelectors.selectCurrentPage);
  pageSize$ = this.store.select(SensorsSelectors.selectPageSize);

  displayedColumns: string[] = ['name', 'type', 'status', 'location', 'createdAt', 'actions'];

  filters: SensorFilters = {
    search: '',
    type: '',
    status: '',
  };

  ngOnInit(): void {
    this.store
      .select(SensorsSelectors.selectSensorsFilters)
      .pipe(takeUntil(this.destroy$))
      .subscribe((filters) => {
        this.filters = { ...filters };
      });

    this.loadSensors();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadSensors(): void {
    this.store
      .select(SensorsSelectors.selectSensorsPagination)
      .pipe(takeUntil(this.destroy$))
      .subscribe((pagination) => {
        this.store.dispatch(SensorsActions.loadSensors({ pagination, filters: this.filters }));
      });
  }

  onFilterChange(): void {
    this.store.dispatch(SensorsActions.setSensorFilters({ filters: this.filters }));
    this.loadSensors();
  }

  clearFilters(): void {
    this.filters = {
      search: '',
      type: '',
      status: '',
    };
    this.onFilterChange();
  }

  onPageChange(event: PageEvent): void {
    this.store.dispatch(
      SensorsActions.setSensorPagination({
        pagination: {
          page: event.pageIndex,
          size: event.pageSize,
          sort: 'createdAt',
          direction: 'desc',
        },
      })
    );
    this.loadSensors();
  }

  onDelete(sensor: Sensor): void {
    if (confirm(`Are you sure you want to delete sensor "${sensor.name}"?`)) {
      this.store.dispatch(SensorsActions.deleteSensor({ id: sensor.id }));
      // Reload after a short delay
      setTimeout(() => this.loadSensors(), 500);
    }
  }
}
