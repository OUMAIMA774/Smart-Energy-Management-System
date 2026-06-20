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
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatListModule } from '@angular/material/list';
import { TranslateModule } from '@ngx-translate/core';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration, ChartType } from 'chart.js';
import * as AnalyticsActions from '../../store/analytics.actions';
import * as AnalyticsSelectors from '../../store/analytics.selectors';
import { SensorsService } from '../../../sensors/services/sensors.service';
import { Sensor } from '../../../sensors/store/sensors.actions';

@Component({
  selector: 'app-comparison-view',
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
    MatDatepickerModule,
    MatNativeDateModule,
    MatListModule,
    TranslateModule,
    BaseChartDirective,
  ],
  template: `
    <div class="comparison-view-container">
      <mat-card>
        <mat-card-header>
          <mat-card-title>{{ 'analytics.sensorComparison' | translate }}</mat-card-title>
        </mat-card-header>

        <mat-card-content>
          <!-- Filters -->
          <div class="filters">
            <mat-form-field appearance="outline" class="sensor-select">
              <mat-label>{{ 'analytics.selectSensors' | translate }}</mat-label>
              <mat-select [(ngModel)]="selectedSensorIds" multiple>
                <mat-option *ngFor="let sensor of availableSensors" [value]="sensor.id">
                  {{ sensor.name }}
                </mat-option>
              </mat-select>
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>{{ 'analytics.dateFrom' | translate }}</mat-label>
              <input matInput [matDatepicker]="pickerFrom" [(ngModel)]="dateFrom" />
              <mat-datepicker-toggle matSuffix [for]="pickerFrom"></mat-datepicker-toggle>
              <mat-datepicker #pickerFrom></mat-datepicker>
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>{{ 'analytics.dateTo' | translate }}</mat-label>
              <input matInput [matDatepicker]="pickerTo" [(ngModel)]="dateTo" />
              <mat-datepicker-toggle matSuffix [for]="pickerTo"></mat-datepicker-toggle>
              <mat-datepicker #pickerTo></mat-datepicker>
            </mat-form-field>

            <button 
              mat-raised-button 
              color="primary" 
              (click)="compare()"
              [disabled]="selectedSensorIds.length < 2"
            >
              <mat-icon>compare</mat-icon>
              {{ 'analytics.compare' | translate }}
            </button>
          </div>

          <!-- Info Message -->
          <div *ngIf="selectedSensorIds.length < 2" class="info-message">
            <mat-icon>info</mat-icon>
            <span>{{ 'analytics.selectAtLeast2Sensors' | translate }}</span>
          </div>

          <!-- Loading -->
          <div *ngIf="loading$ | async" class="loading">
            <mat-spinner diameter="50"></mat-spinner>
          </div>

          <!-- Comparison Chart -->
          <div *ngIf="(loading$ | async) === false && comparisonData" class="chart-container">
            <canvas
              baseChart
              [type]="chartType"
              [data]="chartData"
              [options]="chartOptions"
            ></canvas>
          </div>

          <!-- Comparison Stats -->
          <div *ngIf="(loading$ | async) === false && comparisonData" class="comparison-stats">
            <div class="stat-card" *ngFor="let sensor of comparisonData.sensors; let i = index">
              <div class="stat-header">
                <mat-icon [style.color]="chartColors[i]">sensors</mat-icon>
                <h3>{{ sensor.sensorName }}</h3>
              </div>
              <mat-list>
                <mat-list-item>
                  <span matListItemTitle>{{ 'analytics.totalConsumption' | translate }}</span>
                  <span matListItemLine>{{ sensor.total | number: '1.2-2' }} kWh</span>
                </mat-list-item>
                <mat-list-item>
                  <span matListItemTitle>{{ 'analytics.averageConsumption' | translate }}</span>
                  <span matListItemLine>{{ sensor.average | number: '1.2-2' }} kWh</span>
                </mat-list-item>
                <mat-list-item>
                  <span matListItemTitle>{{ 'analytics.peakConsumption' | translate }}</span>
                  <span matListItemLine>{{ sensor.peak | number: '1.2-2' }} kWh</span>
                </mat-list-item>
              </mat-list>
            </div>
          </div>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [
    `
      .comparison-view-container {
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

      .sensor-select {
        min-width: 300px;
      }

      .info-message {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 12px;
        background-color: #e3f2fd;
        color: #0277bd;
        border-radius: 4px;
        margin-bottom: 24px;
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

      .comparison-stats {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
        gap: 16px;
      }

      .stat-card {
        padding: 20px;
        background-color: #f5f5f5;
        border-radius: 8px;
      }

      .stat-header {
        display: flex;
        align-items: center;
        gap: 12px;
        margin-bottom: 16px;
      }

      .stat-header mat-icon {
        font-size: 32px;
        width: 32px;
        height: 32px;
      }

      .stat-header h3 {
        margin: 0;
        font-size: 18px;
        font-weight: 500;
      }

      mat-list {
        padding: 0;
      }

      mat-list-item {
        height: auto !important;
        min-height: 48px;
      }

      [matListItemTitle] {
        font-size: 14px;
        color: #757575;
      }

      [matListItemLine] {
        font-size: 18px;
        font-weight: 500;
        color: #212121;
        margin-top: 4px;
      }

      @media (max-width: 768px) {
        .comparison-view-container {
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

        .comparison-stats {
          grid-template-columns: 1fr;
        }
      }
    `,
  ],
})
export class ComparisonViewComponent implements OnInit, OnDestroy {
  private store = inject(Store);
  private sensorsService = inject(SensorsService);
  private destroy$ = new Subject<void>();

  comparison$ = this.store.select(AnalyticsSelectors.selectComparison);
  loading$ = this.store.select(AnalyticsSelectors.selectAnalyticsLoading);

  comparisonData: any = null;
  availableSensors: Sensor[] = [];
  selectedSensorIds: string[] = [];
  dateFrom: string = this.getDefaultFrom();
  dateTo: string = this.getDefaultTo();

  chartColors = [
    '#1976d2',
    '#388e3c',
    '#f57c00',
    '#c62828',
    '#7b1fa2',
    '#0288d1',
  ];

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
    },
  };

  ngOnInit(): void {
    this.loadAvailableSensors();
    this.subscribeToComparison();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadAvailableSensors(): void {
    this.sensorsService
      .getSensors({ page: 0, size: 100 }, { status: 'ACTIVE' })
      .pipe(takeUntil(this.destroy$))
      .subscribe((response) => {
        this.availableSensors = response.content;
      });
  }

  subscribeToComparison(): void {
    this.comparison$.pipe(takeUntil(this.destroy$)).subscribe((data) => {
      if (data) {
        this.comparisonData = data;
        this.updateChart(data);
      }
    });
  }

  updateChart(data: any): void {
    const timestamps = data.sensors[0]?.data.map((item: any) => 
      new Date(item.timestamp).toLocaleDateString()
    ) || [];

    this.chartData = {
      labels: timestamps,
      datasets: data.sensors.map((sensor: any, index: number) => ({
        label: sensor.sensorName,
        data: sensor.data.map((item: any) => item.value),
        borderColor: this.chartColors[index % this.chartColors.length],
        backgroundColor: `${this.chartColors[index % this.chartColors.length]}20`,
        fill: false,
        tension: 0.4,
      })),
    };
  }

  compare(): void {
    if (this.selectedSensorIds.length < 2) return;

    this.store.dispatch(
      AnalyticsActions.loadComparison({
        sensorIds: this.selectedSensorIds,
        from: new Date(this.dateFrom).toISOString(),
        to: new Date(this.dateTo).toISOString(),
      })
    );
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
