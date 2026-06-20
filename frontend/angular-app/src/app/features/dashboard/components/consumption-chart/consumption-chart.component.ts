import { Component, Input, OnChanges, SimpleChanges, ViewChild, ElementRef, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { TranslateModule } from '@ngx-translate/core';
import { Chart, registerables } from 'chart.js';
import { ConsumptionChartData } from '../../store/dashboard.actions';

Chart.register(...registerables);

@Component({
  selector: 'app-consumption-chart',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    TranslateModule
  ],
  template: `
    <mat-card class="chart-card">
      <mat-card-header>
        <div class="chart-header">
          <div class="title-section">
            <mat-icon>show_chart</mat-icon>
            <h3>{{ 'dashboard.consumptionTrend' | translate }}</h3>
          </div>
          <div class="actions">
            <button mat-icon-button (click)="onRefresh()" *ngIf="!loading">
              <mat-icon>refresh</mat-icon>
            </button>
          </div>
        </div>
      </mat-card-header>
      <mat-card-content>
        <div class="chart-container" *ngIf="!loading && chartData">
          <canvas #chartCanvas></canvas>
        </div>
        <div class="chart-loading" *ngIf="loading">
          <mat-icon class="spin">refresh</mat-icon>
          <p>{{ 'common.loading' | translate }}</p>
        </div>
        <div class="chart-empty" *ngIf="!loading && !chartData">
          <mat-icon>bar_chart</mat-icon>
          <p>{{ 'dashboard.noDataAvailable' | translate }}</p>
        </div>
      </mat-card-content>
    </mat-card>
  `,
  styles: [`
    .chart-card {
      height: 100%;
      display: flex;
      flex-direction: column;
      background: var(--color-surface);
      border-radius: var(--radius-xl);
      box-shadow: var(--shadow-md);
    }

    mat-card-header {
      padding: var(--spacing-lg) var(--spacing-xl);
      border-bottom: 2px solid var(--color-border);
      background: var(--color-surface-alt);
    }

    .chart-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      width: 100%;
      gap: var(--spacing-md);
    }

    .title-section {
      display: flex;
      align-items: center;
      gap: var(--spacing-md);
      flex: 1;
      min-width: 0;
    }

    .title-section mat-icon {
      color: var(--color-primary-dark);
      font-size: 28px;
      width: 28px;
      height: 28px;
      flex-shrink: 0;
    }

    .title-section h3 {
      margin: 0;
      font-size: var(--font-size-lg);
      font-weight: 700;
      color: var(--color-text-primary);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    mat-card-content {
      flex: 1;
      padding: 20px;
      min-height: 300px;
    }

    .chart-container {
      position: relative;
      height: 400px;
      width: 100%;
    }

    .chart-loading,
    .chart-empty {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      height: 400px;
      color: #999;
    }

    .chart-loading mat-icon,
    .chart-empty mat-icon {
      font-size: 48px;
      width: 48px;
      height: 48px;
      margin-bottom: 16px;
    }

    @keyframes spin {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }

    .spin {
      animation: spin 1s linear infinite;
      color: var(--primary-color, #1976d2);
    }

    .chart-empty mat-icon {
      color: #ccc;
    }

    /* Responsive */
    @media (max-width: 960px) {
      .chart-container {
        height: 300px;
      }

      .chart-loading,
      .chart-empty {
        height: 300px;
      }
    }
  `]
})
export class ConsumptionChartComponent implements OnChanges, AfterViewInit {
  @ViewChild('chartCanvas') chartCanvas?: ElementRef<HTMLCanvasElement>;
  @Input() chartData?: ConsumptionChartData | null;
  @Input() loading: boolean = false;

  private chart?: Chart<'bar'>;

  ngAfterViewInit(): void {
    if (this.chartData && this.chartCanvas) {
      this.createChart();
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['chartData'] && !changes['chartData'].firstChange && this.chartCanvas) {
      this.updateChart();
    }
  }

  onRefresh(): void {
    // Emit refresh event to parent component
  }

  private createChart(): void {
    if (!this.chartCanvas || !this.chartData) return;

    const ctx = this.chartCanvas.nativeElement.getContext('2d');
    if (!ctx) return;

    this.chart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: this.chartData.labels,
        datasets: this.chartData.datasets.map((dataset, index) => ({
          label: dataset.label,
          data: dataset.data,
          borderColor: dataset.borderColor || this.getDefaultColor(index),
          backgroundColor: dataset.backgroundColor || this.getDefaultBackgroundColor(index),
          borderWidth: 2,
          borderRadius: 8,
          borderSkipped: false,
          barThickness: 'flex' as 'flex',
          maxBarThickness: 40
        }))
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: true,
            position: 'top',
            labels: {
              usePointStyle: true,
              padding: 15,
              font: {
                size: 12
              }
            }
          },
          tooltip: {
            mode: 'index',
            intersect: false,
            backgroundColor: 'rgba(0, 0, 0, 0.8)',
            padding: 12,
            titleFont: {
              size: 14,
              weight: 'bold'
            },
            bodyFont: {
              size: 13
            },
            callbacks: {
              label: (context) => {
                const label = context.dataset.label || '';
                const value = context.parsed.y;
                return `${label}: ${value?.toFixed(2) || 0} kWh`;
              }
            }
          }
        },
        scales: {
          x: {
            display: true,
            grid: {
              display: false
            },
            ticks: {
              font: {
                size: 11
              }
            }
          },
          y: {
            display: true,
            beginAtZero: true,
            grid: {
              color: 'rgba(0, 0, 0, 0.05)'
            },
            ticks: {
              font: {
                size: 11
              },
              callback: (value) => {
                return `${value} kWh`;
              }
            }
          }
        },
        interaction: {
          mode: 'nearest',
          axis: 'x',
          intersect: false
        }
      }
    });
  }

  private updateChart(): void {
    if (!this.chart || !this.chartData) return;

    this.chart.data.labels = this.chartData.labels;
    this.chart.data.datasets = this.chartData.datasets.map((dataset, index) => ({
      label: dataset.label,
      data: dataset.data,
      borderColor: dataset.borderColor || this.getDefaultColor(index),
      backgroundColor: dataset.backgroundColor || this.getDefaultBackgroundColor(index),
      borderWidth: 2,
      fill: true,
      tension: 0.4,
      pointRadius: 4,
      pointHoverRadius: 6
    }));

    this.chart.update();
  }

  private getDefaultColor(index: number): string {
    const colors = [
      '#5FEDD4', // Mint primary
      '#3D4C7A', // Navy
      '#7B68EE', // Purple accent
      '#FFB84D', // Orange
      '#4ECDC4'  // Cyan
    ];
    return colors[index % colors.length];
  }

  private getDefaultBackgroundColor(index: number): string {
    const colors = [
      'rgba(95, 237, 212, 0.8)',
      'rgba(61, 76, 122, 0.8)',
      'rgba(123, 104, 238, 0.8)',
      'rgba(156, 39, 176, 0.1)',
      'rgba(244, 67, 54, 0.1)'
    ];
    return colors[index % colors.length];
  }
}
