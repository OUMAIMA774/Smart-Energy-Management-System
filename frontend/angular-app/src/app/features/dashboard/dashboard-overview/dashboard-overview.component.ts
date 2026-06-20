import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Store } from '@ngrx/store';
import { interval, Subject } from 'rxjs';
import { takeUntil, filter } from 'rxjs/operators';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatTooltipModule } from '@angular/material/tooltip';
import { TranslateModule } from '@ngx-translate/core';
import { KpiCardComponent } from '../components/kpi-card/kpi-card.component';
import { ConsumptionChartComponent } from '../components/consumption-chart/consumption-chart.component';
import { RecentAlertsComponent } from '../components/recent-alerts/recent-alerts.component';
import { AuthService } from '../../../core/services/auth.service';
import * as DashboardActions from '../store/dashboard.actions';
import * as DashboardSelectors from '../store/dashboard.selectors';

@Component({
  selector: 'app-dashboard-overview',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatButtonModule,
    MatIconModule,
    MatSlideToggleModule,
    MatTooltipModule,
    TranslateModule,
    KpiCardComponent,
    ConsumptionChartComponent,
    RecentAlertsComponent
  ],
  template: `
    <div class="dashboard-container">
      <!-- Header -->
      <div class="dashboard-header">
        <div class="title-section">
          <h1>{{ 'dashboard.title' | translate }}</h1>
          <p class="last-refresh" *ngIf="lastRefresh$ | async as lastRefresh">
            {{ 'dashboard.lastRefresh' | translate }}: {{ lastRefresh | date: 'short' }}
          </p>
        </div>
        <div class="actions">
          <mat-slide-toggle
            [(ngModel)]="autoRefreshEnabled"
            (change)="toggleAutoRefresh($event.checked)"
            [matTooltip]="'dashboard.autoRefresh' | translate">
            {{ 'dashboard.autoRefresh' | translate }}
          </mat-slide-toggle>
          <button mat-raised-button color="primary" (click)="onRefresh()" [disabled]="loading$ | async">
            <mat-icon>refresh</mat-icon>
            {{ 'common.refresh' | translate }}
          </button>
        </div>
      </div>

      <!-- KPI Cards Grid -->
      <div class="kpi-grid">
        <app-kpi-card
          [title]="'dashboard.totalConsumption'"
          [value]="(kpis$ | async)?.totalConsumption || 0"
          [unit]="'kWh'"
          [icon]="'bolt'"
          [iconColor]="'primary'"
          [loading]="(loading$ | async) ?? false"
          [format]="'1.0-2'">
        </app-kpi-card>

        <app-kpi-card
          [title]="'dashboard.averageConsumption'"
          [value]="(kpis$ | async)?.averageConsumption || 0"
          [unit]="'kWh'"
          [icon]="'show_chart'"
          [iconColor]="'info'"
          [loading]="(loading$ | async) ?? false"
          [format]="'1.0-2'">
        </app-kpi-card>

        <app-kpi-card
          [title]="'dashboard.peakConsumption'"
          [value]="(kpis$ | async)?.peakConsumption || 0"
          [unit]="'kWh'"
          [icon]="'trending_up'"
          [iconColor]="'warning'"
          [loading]="(loading$ | async) ?? false"
          [format]="'1.0-2'">
        </app-kpi-card>

        <app-kpi-card
          [title]="'dashboard.activeSensors'"
          [value]="(kpis$ | async)?.activeSensors || 0"
          [icon]="'sensors'"
          [iconColor]="'success'"
          [loading]="(loading$ | async) ?? false"
          [format]="'1.0-0'">
        </app-kpi-card>
      </div>

      <!-- Chart and Alerts Row -->
      <div class="content-grid">
        <div class="chart-section">
          <app-consumption-chart
            [chartData]="chartData$ | async"
            [loading]="(loading$ | async) ?? false">
          </app-consumption-chart>
        </div>

        <div class="alerts-section">
          <app-recent-alerts
            [alerts]="(recentAlerts$ | async) ?? []"
            [loading]="(loading$ | async) ?? false">
          </app-recent-alerts>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .dashboard-container {
      padding: var(--spacing-2xl);
      max-width: 1600px;
      margin: 0 auto;
      background: var(--color-background);
      min-height: 100vh;
    }

    .dashboard-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: var(--spacing-2xl);
      padding: var(--spacing-xl);
      background: linear-gradient(135deg, var(--color-surface) 0%, var(--color-surface-alt) 100%);
      border-radius: var(--radius-xl);
      box-shadow: var(--shadow-sm);
    }

    .title-section h1 {
      margin: 0 0 var(--spacing-xs) 0;
      font-size: var(--font-size-3xl);
      font-weight: 700;
      color: var(--color-text-primary);
      background: linear-gradient(135deg, var(--color-secondary-dark) 0%, var(--color-accent) 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }

    .last-refresh {
      margin: 0;
      font-size: var(--font-size-sm);
      color: var(--color-text-tertiary);
      display: flex;
      align-items: center;
      gap: var(--spacing-xs);
    }

    .last-refresh::before {
      content: '⏱';
    }

    .actions {
      display: flex;
      align-items: center;
      gap: var(--spacing-lg);
    }

    mat-slide-toggle {
      margin-right: var(--spacing-sm);
    }

    .kpi-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: var(--spacing-xl);
      margin-bottom: var(--spacing-2xl);
    }

    .content-grid {
      display: grid;
      grid-template-columns: 2fr 1fr;
      gap: var(--spacing-xl);
    }

    .chart-section,
    .alerts-section {
      background: var(--color-surface);
      border-radius: var(--radius-xl);
      padding: var(--spacing-xl);
      box-shadow: var(--shadow-md);
      transition: box-shadow var(--transition-base);
      min-height: 450px;
    }

    .chart-section:hover,
    .alerts-section:hover {
      box-shadow: var(--shadow-lg);
    }

    /* Welcome Card Animation */
    @keyframes slideInDown {
      from {
        opacity: 0;
        transform: translateY(-20px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    .dashboard-header {
      animation: slideInDown 0.5s ease-out;
    }

    .kpi-grid > * {
      animation: slideInDown 0.5s ease-out;
      animation-fill-mode: both;
    }

    .kpi-grid > *:nth-child(1) { animation-delay: 0.1s; }
    .kpi-grid > *:nth-child(2) { animation-delay: 0.2s; }
    .kpi-grid > *:nth-child(3) { animation-delay: 0.3s; }
    .kpi-grid > *:nth-child(4) { animation-delay: 0.4s; }

    /* Responsive */
    @media (max-width: 1200px) {
      .content-grid {
        grid-template-columns: 1fr;
      }
    }

    @media (max-width: 768px) {
      .dashboard-container {
        padding: var(--spacing-lg);
      }

      .dashboard-header {
        flex-direction: column;
        align-items: flex-start;
        gap: var(--spacing-lg);
        padding: var(--spacing-lg);
      }

      .actions {
        width: 100%;
        flex-direction: column;
        align-items: stretch;
        gap: var(--spacing-md);
      }

      .actions button {
        width: 100%;
      }

      .kpi-grid {
        grid-template-columns: 1fr;
        gap: var(--spacing-lg);
      }

      .title-section h1 {
        font-size: var(--font-size-2xl);
      }

      .chart-section,
      .alerts-section {
        padding: var(--spacing-lg);
      }
    }

    @media (max-width: 600px) {
      .kpi-grid {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class DashboardOverviewComponent implements OnInit, OnDestroy {
  private store = inject(Store);
  private authService = inject(AuthService);
  private destroy$ = new Subject<void>();

  autoRefreshEnabled = true;
  private readonly REFRESH_INTERVAL = 30000; // 30 seconds
  private tenantId?: string;

  kpis$ = this.store.select(DashboardSelectors.selectDashboardKPIs);
  chartData$ = this.store.select(DashboardSelectors.selectConsumptionChartData);
  recentAlerts$ = this.store.select(DashboardSelectors.selectRecentAlerts);
  loading$ = this.store.select(DashboardSelectors.selectDashboardLoading);
  lastRefresh$ = this.store.select(DashboardSelectors.selectLastRefresh);

  ngOnInit(): void {
    this.authService.getCurrentUser()
      .pipe(takeUntil(this.destroy$))
      .subscribe(user => {
        if (user?.tenantId) {
          this.tenantId = user.tenantId;
          this.loadDashboardData();
        }
      });
    
    this.setupAutoRefresh();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadDashboardData(): void {
    if (!this.tenantId) return;

    const now = new Date();
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    // Load all dashboard data
    this.store.dispatch(DashboardActions.loadDashboardKPIs({ tenantId: this.tenantId, period: '7d' }));
    this.store.dispatch(DashboardActions.loadConsumptionData({
      tenantId: this.tenantId,
      from: sevenDaysAgo,
      to: now,
      granularity: 'daily'
    }));
    this.store.dispatch(DashboardActions.loadRecentAlerts({ tenantId: this.tenantId, limit: 10 }));
  }

  private setupAutoRefresh(): void {
    interval(this.REFRESH_INTERVAL)
      .pipe(
        takeUntil(this.destroy$),
        filter(() => this.autoRefreshEnabled)
      )
      .subscribe(() => {
        this.onRefresh();
      });
  }

  onRefresh(): void {
    if (!this.tenantId) return;
    this.store.dispatch(DashboardActions.refreshDashboard({ tenantId: this.tenantId }));
  }

  toggleAutoRefresh(enabled: boolean): void {
    this.autoRefreshEnabled = enabled;
    this.store.dispatch(DashboardActions.setAutoRefresh({ enabled }));
  }
}
