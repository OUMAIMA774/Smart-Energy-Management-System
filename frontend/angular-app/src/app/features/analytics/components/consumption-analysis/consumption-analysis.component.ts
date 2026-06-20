import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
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
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { TranslateModule } from '@ngx-translate/core';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration, ChartType } from 'chart.js';
import * as AnalyticsActions from '../../store/analytics.actions';
import * as AnalyticsSelectors from '../../store/analytics.selectors';
import { AnalyticsFilters } from '../../store/analytics.actions';
import { AuthService } from '../../../../core/services/auth.service';

@Component({
  selector: 'app-consumption-analysis',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatDatepickerModule,
    MatNativeDateModule,
    TranslateModule,
    BaseChartDirective,
  ],
  template: `
    <div class="consumption-analysis-container">
      <mat-card>
        <mat-card-header>
          <mat-card-title>{{ 'analytics.consumptionAnalysis' | translate }}</mat-card-title>
        </mat-card-header>

        <mat-card-content>
          <!-- Filters -->
          <div class="filters">
            <mat-form-field appearance="outline">
              <mat-label>{{ 'analytics.dateFrom' | translate }}</mat-label>
              <input matInput [matDatepicker]="pickerFrom" [(ngModel)]="filters.from" />
              <mat-datepicker-toggle matSuffix [for]="pickerFrom"></mat-datepicker-toggle>
              <mat-datepicker #pickerFrom></mat-datepicker>
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>{{ 'analytics.dateTo' | translate }}</mat-label>
              <input matInput [matDatepicker]="pickerTo" [(ngModel)]="filters.to" />
              <mat-datepicker-toggle matSuffix [for]="pickerTo"></mat-datepicker-toggle>
              <mat-datepicker #pickerTo></mat-datepicker>
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>{{ 'analytics.granularity.title' | translate }}</mat-label>
              <mat-select [(ngModel)]="filters.granularity">
                <mat-option value="HOURLY">{{ 'analytics.granularity.hourly' | translate }}</mat-option>
                <mat-option value="DAILY">{{ 'analytics.granularity.daily' | translate }}</mat-option>
                <mat-option value="WEEKLY">{{ 'analytics.granularity.weekly' | translate }}</mat-option>
                <mat-option value="MONTHLY">{{ 'analytics.granularity.monthly' | translate }}</mat-option>
              </mat-select>
            </mat-form-field>

            <button mat-raised-button color="primary" (click)="applyFilters()">
              <mat-icon>search</mat-icon>
              {{ 'common.apply' | translate }}
            </button>

            <button mat-stroked-button (click)="resetFilters()">
              <mat-icon>clear</mat-icon>
              {{ 'common.reset' | translate }}
            </button>
          </div>

          <!-- Loading -->
          <div *ngIf="loading$ | async" class="loading">
            <mat-spinner diameter="50"></mat-spinner>
          </div>

          <!-- Chart -->
          <div *ngIf="(loading$ | async) === false && consumptionData" class="chart-container">
            <canvas
              baseChart
              [type]="chartType"
              [data]="chartData"
              [options]="chartOptions"
            ></canvas>
          </div>

          <!-- Stats -->
          <div *ngIf="(loading$ | async) === false && consumptionData" class="stats">
            <div class="stat-card">
              <mat-icon>sigma</mat-icon>
              <div class="stat-content">
                <span class="stat-label">{{ 'analytics.totalConsumption' | translate }}</span>
                <span class="stat-value">{{ (totalConsumption$ | async) ?? 0 | number: '1.2-2' }} kWh</span>
              </div>
            </div>

            <div class="stat-card">
              <mat-icon>trending_flat</mat-icon>
              <div class="stat-content">
                <span class="stat-label">{{ 'analytics.averageConsumption' | translate }}</span>
                <span class="stat-value">{{ (averageConsumption$ | async) ?? 0 | number: '1.2-2' }} kWh</span>
              </div>
            </div>

            <div class="stat-card">
              <mat-icon>trending_up</mat-icon>
              <div class="stat-content">
                <span class="stat-label">{{ 'analytics.peakConsumption' | translate }}</span>
                <span class="stat-value">{{ (peakConsumption$ | async) ?? 0 | number: '1.2-2' }} kWh</span>
              </div>
            </div>
          </div>

          <!-- No Data -->
          <div *ngIf="(loading$ | async) === false && !consumptionData" class="no-data">
            <mat-icon>insert_chart_outlined</mat-icon>
            <p>{{ 'analytics.noData' | translate }}</p>
          </div>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [
    `
      .consumption-analysis-container {
        padding: 24px;
      }

      mat-card-header {
        margin-bottom: 24px;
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

      .chart-container {
        margin: 24px 0;
        height: 400px;
        position: relative;
      }

      .stats {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
        gap: 16px;
        margin-top: 24px;
      }

      .stat-card {
        display: flex;
        align-items: center;
        gap: 16px;
        padding: 20px;
        background-color: #f5f5f5;
        border-radius: 8px;
        transition: transform 0.2s;
      }

      .stat-card:hover {
        transform: translateY(-2px);
        box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
      }

      .stat-card mat-icon {
        font-size: 48px;
        width: 48px;
        height: 48px;
        color: #1976d2;
      }

      .stat-content {
        display: flex;
        flex-direction: column;
      }

      .stat-label {
        font-size: 14px;
        color: #757575;
        margin-bottom: 4px;
      }

      .stat-value {
        font-size: 24px;
        font-weight: 500;
        color: #212121;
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
        .consumption-analysis-container {
          padding: 16px;
        }

        .filters {
          flex-direction: column;
        }

        .filters mat-form-field {
          width: 100%;
        }

        .chart-container {
          height: 300px;
        }

        .stats {
          grid-template-columns: 1fr;
        }
      }
    `,
  ],
})
export class ConsumptionAnalysisComponent implements OnInit, OnDestroy {
  private store = inject(Store);
  private authService = inject(AuthService);
  private destroy$ = new Subject<void>();

  consumptionData$ = this.store.select(AnalyticsSelectors.selectConsumptionData);
  loading$ = this.store.select(AnalyticsSelectors.selectAnalyticsLoading);
  totalConsumption$ = this.store.select(AnalyticsSelectors.selectTotalConsumption);
  averageConsumption$ = this.store.select(AnalyticsSelectors.selectAverageConsumption);
  peakConsumption$ = this.store.select(AnalyticsSelectors.selectPeakConsumption);

  consumptionData: any = null;
  tenantId: string | null = null;

  filters: AnalyticsFilters = {
    from: this.getDefaultFrom(),
    to: this.getDefaultTo(),
    granularity: 'DAILY',
  };

  chartType: ChartType = 'line';
  chartData: ChartConfiguration['data'] = {
    labels: [],
    datasets: [],
  };
  chartOptions: ChartConfiguration['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        position: 'top',
      },
      tooltip: {
        mode: 'index',
        intersect: false,
        callbacks: {
          label: (context) => {
            return `${context.dataset.label}: ${context.parsed.y?.toFixed(2) ?? 0} kWh`;
          },
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        title: {
          display: true,
          text: 'kWh',
        },
      },
      x: {
        title: {
          display: true,
          text: 'Time',
        },
      },
    },
  };

  ngOnInit(): void {
    this.loadTenantId();
    this.subscribeToConsumptionData();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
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
        this.applyFilters();
      });
  }

  subscribeToConsumptionData(): void {
    this.consumptionData$.pipe(takeUntil(this.destroy$)).subscribe((data) => {
      if (data) {
        this.consumptionData = data;
        this.updateChart(data);
      }
    });
  }

  updateChart(data: any): void {
    this.chartData = {
      labels: data.data.map((item: any) => new Date(item.timestamp).toLocaleDateString()),
      datasets: [
        {
          label: 'Consumption (kWh)',
          data: data.data.map((item: any) => item.value),
          borderColor: '#1976d2',
          backgroundColor: 'rgba(25, 118, 210, 0.1)',
          fill: true,
          tension: 0.4,
        },
      ],
    };
  }

  applyFilters(): void {
    if (!this.tenantId) return;

    const analyticsFilters: AnalyticsFilters = {
      ...this.filters,
      tenantId: this.tenantId,
      from: this.filters.from ? new Date(this.filters.from).toISOString() : undefined,
      to: this.filters.to ? new Date(this.filters.to).toISOString() : undefined,
    };

    this.store.dispatch(AnalyticsActions.loadConsumptionData({ filters: analyticsFilters }));
  }

  resetFilters(): void {
    this.filters = {
      from: this.getDefaultFrom(),
      to: this.getDefaultTo(),
      granularity: 'DAILY',
    };
    this.applyFilters();
  }

  getDefaultFrom(): string {
    const date = new Date();
    date.setDate(date.getDate() - 7);
    return date.toISOString().split('T')[0];
  }

  getDefaultTo(): string {
    return new Date().toISOString().split('T')[0];
  }
}
