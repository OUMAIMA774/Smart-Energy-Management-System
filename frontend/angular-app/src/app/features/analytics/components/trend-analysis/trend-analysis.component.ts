import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Store } from '@ngrx/store';
import { Subject } from 'rxjs';
import { takeUntil, filter } from 'rxjs/operators';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatChipsModule } from '@angular/material/chips';
import { MatTooltipModule } from '@angular/material/tooltip';
import { TranslateModule } from '@ngx-translate/core';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration, ChartType } from 'chart.js';
import * as AnalyticsActions from '../../store/analytics.actions';
import * as AnalyticsSelectors from '../../store/analytics.selectors';
import { TrendData } from '../../store/analytics.actions';
import { AuthService } from '../../../../core/services/auth.service';

@Component({
  selector: 'app-trend-analysis',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatChipsModule,
    MatTooltipModule,
    TranslateModule,
    BaseChartDirective,
  ],
  template: `
    <div class="trend-analysis-container">
      <mat-card>
        <mat-card-header>
          <mat-card-title>{{ 'analytics.trendAnalysis' | translate }}</mat-card-title>
          <div class="header-actions">
            <mat-form-field appearance="outline" class="period-select">
              <mat-label>{{ 'analytics.period' | translate }}</mat-label>
              <mat-select [(ngModel)]="selectedPeriod" (ngModelChange)="loadTrends()">
                <mat-option value="7d">{{ 'analytics.periods.7d' | translate }}</mat-option>
                <mat-option value="30d">{{ 'analytics.periods.30d' | translate }}</mat-option>
                <mat-option value="90d">{{ 'analytics.periods.90d' | translate }}</mat-option>
              </mat-select>
            </mat-form-field>

            <button mat-icon-button (click)="loadTrends()" [matTooltip]="'common.refresh' | translate">
              <mat-icon>refresh</mat-icon>
            </button>
          </div>
        </mat-card-header>

        <mat-card-content>
          <!-- Loading -->
          <div *ngIf="loading$ | async" class="loading">
            <mat-spinner diameter="50"></mat-spinner>
          </div>

          <!-- Trends Chart -->
          <div *ngIf="(loading$ | async) === false && trendsData" class="chart-container">
            <canvas
              baseChart
              [type]="chartType"
              [data]="chartData"
              [options]="chartOptions"
            ></canvas>
          </div>

          <!-- Trend Cards -->
          <div *ngIf="(loading$ | async) === false && trendsData" class="trend-cards">
            <div class="trend-card" *ngFor="let trend of trendsData.trends">
              <div class="trend-header">
                <span class="trend-period">{{ trend.period }}</span>
                <mat-chip [ngClass]="getTrendClass(trend.change)">
                  <mat-icon>{{ getTrendIcon(trend.change) }}</mat-icon>
                  {{ trend.changePercentage | number: '1.1-1' }}%
                </mat-chip>
              </div>
              <div class="trend-value">{{ trend.value | number: '1.2-2' }} kWh</div>
              <div class="trend-change" [ngClass]="getTrendChangeClass(trend.change)">
                {{ trend.change > 0 ? '+' : '' }}{{ trend.change | number: '1.2-2' }} kWh
              </div>
            </div>
          </div>

          <!-- No Data -->
          <div *ngIf="(loading$ | async) === false && !trendsData" class="no-data">
            <mat-icon>show_chart</mat-icon>
            <p>{{ 'analytics.noTrends' | translate }}</p>
          </div>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [
    `
      .trend-analysis-container {
        padding: 24px;
      }

      mat-card-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 24px;
      }

      .header-actions {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-left: auto;
      }

      .period-select {
        width: 150px;
        margin-bottom: 0;
      }

      .loading {
        display: flex;
        justify-content: center;
        align-items: center;
        padding: 48px;
      }

      .chart-container {
        height: 400px;
        margin-bottom: 24px;
        position: relative;
      }

      .trend-cards {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
        gap: 16px;
      }

      .trend-card {
        padding: 20px;
        background-color: #f5f5f5;
        border-radius: 8px;
        transition: transform 0.2s;
      }

      .trend-card:hover {
        transform: translateY(-2px);
        box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
      }

      .trend-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 12px;
      }

      .trend-period {
        font-size: 14px;
        color: #757575;
        font-weight: 500;
      }

      mat-chip {
        font-size: 12px;
        font-weight: 600;
        display: flex;
        align-items: center;
        gap: 4px;
      }

      mat-chip mat-icon {
        font-size: 16px;
        width: 16px;
        height: 16px;
      }

      .trend-positive {
        background-color: #e8f5e9;
        color: #2e7d32;
      }

      .trend-negative {
        background-color: #ffebee;
        color: #c62828;
      }

      .trend-neutral {
        background-color: #f5f5f5;
        color: #757575;
      }

      .trend-value {
        font-size: 28px;
        font-weight: 500;
        color: #212121;
        margin-bottom: 8px;
      }

      .trend-change {
        font-size: 14px;
        font-weight: 500;
      }

      .trend-change.positive {
        color: #2e7d32;
      }

      .trend-change.negative {
        color: #c62828;
      }

      .trend-change.neutral {
        color: #757575;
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
        .trend-analysis-container {
          padding: 16px;
        }

        mat-card-header {
          flex-direction: column;
          align-items: flex-start;
        }

        .header-actions {
          margin-left: 0;
          margin-top: 16px;
          width: 100%;
        }

        .period-select {
          flex: 1;
        }

        .chart-container {
          height: 300px;
        }

        .trend-cards {
          grid-template-columns: 1fr;
        }
      }
    `,
  ],
})
export class TrendAnalysisComponent implements OnInit, OnDestroy {
  private store = inject(Store);
  private authService = inject(AuthService);
  private destroy$ = new Subject<void>();

  trends$ = this.store.select(AnalyticsSelectors.selectTrends);
  loading$ = this.store.select(AnalyticsSelectors.selectAnalyticsLoading);

  trendsData: any = null;
  tenantId: string | null = null;
  selectedPeriod: '7d' | '30d' | '90d' = '7d';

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
        display: false,
      },
      tooltip: {
        callbacks: {
          label: (context) => {
            return `${context.parsed.y?.toFixed(2) ?? 0} kWh`;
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
    },
  };

  ngOnInit(): void {
    this.loadTenantId();
    this.subscribeToTrends();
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
        this.loadTrends();
      });
  }

  subscribeToTrends(): void {
    this.trends$.pipe(takeUntil(this.destroy$)).subscribe((data) => {
      if (data) {
        this.trendsData = data;
        this.updateChart(data);
      }
    });
  }

  updateChart(data: any): void {
    this.chartData = {
      labels: data.trends.map((trend: TrendData) => trend.period),
      datasets: [
        {
          label: 'Consumption',
          data: data.trends.map((trend: TrendData) => trend.value),
          borderColor: '#1976d2',
          backgroundColor: 'rgba(25, 118, 210, 0.1)',
          fill: true,
          tension: 0.4,
        },
      ],
    };
  }

  loadTrends(): void {
    if (!this.tenantId) return;

    this.store.dispatch(
      AnalyticsActions.loadTrends({
        tenantId: this.tenantId,
        period: this.selectedPeriod,
      })
    );
  }

  getTrendIcon(change: number): string {
    if (change > 0) return 'trending_up';
    if (change < 0) return 'trending_down';
    return 'trending_flat';
  }

  getTrendClass(change: number): string {
    if (change > 0) return 'trend-positive';
    if (change < 0) return 'trend-negative';
    return 'trend-neutral';
  }

  getTrendChangeClass(change: number): string {
    if (change > 0) return 'positive';
    if (change < 0) return 'negative';
    return 'neutral';
  }
}
