import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Store } from '@ngrx/store';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatChipsModule } from '@angular/material/chips';
import { MatTooltipModule } from '@angular/material/tooltip';
import { TranslateModule } from '@ngx-translate/core';
import { FormsModule } from '@angular/forms';
import * as AnalyticsActions from '../../store/analytics.actions';
import * as AnalyticsSelectors from '../../store/analytics.selectors';
import { AuthService } from '../../../../core/services/auth.service';

@Component({
  selector: 'app-efficiency-score',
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
  ],
  template: `
    <div class="efficiency-container">
      <mat-card>
        <mat-card-header>
          <mat-card-title>{{ 'analytics.efficiencyScore' | translate }}</mat-card-title>
          <div class="header-actions">
            <mat-form-field appearance="outline" class="period-select">
              <mat-label>{{ 'analytics.period' | translate }}</mat-label>
              <mat-select [(ngModel)]="selectedPeriod" (selectionChange)="loadKPIs()">
                <mat-option value="7d">{{ 'analytics.last7Days' | translate }}</mat-option>
                <mat-option value="30d">{{ 'analytics.last30Days' | translate }}</mat-option>
                <mat-option value="90d">{{ 'analytics.last90Days' | translate }}</mat-option>
              </mat-select>
            </mat-form-field>
            <button mat-icon-button (click)="loadKPIs()" matTooltip="{{ 'common.refresh' | translate }}">
              <mat-icon>refresh</mat-icon>
            </button>
          </div>
        </mat-card-header>

        <mat-card-content>
          <div *ngIf="loading$ | async" class="loading">
            <mat-spinner diameter="50"></mat-spinner>
          </div>

          <div *ngIf="(loading$ | async) === false && kpisData" class="kpis-container">
            <!-- Efficiency Score -->
            <div class="efficiency-score-card">
              <div class="score-circle" [class]="getScoreClass(kpisData.efficiency)">
                <span class="score-value">{{ kpisData.efficiency | number: '1.0-0' }}</span>
                <span class="score-label">{{ 'analytics.score' | translate }}</span>
              </div>
              <div class="score-status">
                <mat-chip [class]="getChipClass(kpisData.efficiency)">
                  {{ getScoreStatus(kpisData.efficiency) | translate }}
                </mat-chip>
              </div>
            </div>

            <!-- KPI Cards -->
            <div class="kpi-cards">
              <div class="kpi-card">
                <div class="kpi-icon">
                  <mat-icon color="primary">bolt</mat-icon>
                </div>
                <div class="kpi-content">
                  <span class="kpi-label">{{ 'analytics.totalConsumption' | translate }}</span>
                  <span class="kpi-value">{{ kpisData.totalConsumption | number: '1.2-2' }} kWh</span>
                </div>
              </div>

              <div class="kpi-card">
                <div class="kpi-icon">
                  <mat-icon color="accent">timeline</mat-icon>
                </div>
                <div class="kpi-content">
                  <span class="kpi-label">{{ 'analytics.averageConsumption' | translate }}</span>
                  <span class="kpi-value">{{ kpisData.averageConsumption | number: '1.2-2' }} kWh</span>
                </div>
              </div>

              <div class="kpi-card">
                <div class="kpi-icon">
                  <mat-icon color="warn">show_chart</mat-icon>
                </div>
                <div class="kpi-content">
                  <span class="kpi-label">{{ 'analytics.peakConsumption' | translate }}</span>
                  <span class="kpi-value">{{ kpisData.peakConsumption | number: '1.2-2' }} kWh</span>
                </div>
              </div>

              <div class="kpi-card">
                <div class="kpi-icon">
                  <mat-icon style="color: #4caf50">sensors</mat-icon>
                </div>
                <div class="kpi-content">
                  <span class="kpi-label">{{ 'analytics.activeSensors' | translate }}</span>
                  <span class="kpi-value">{{ kpisData.activeSensors }}</span>
                </div>
              </div>
            </div>

            <!-- Efficiency Breakdown -->
            <div class="efficiency-breakdown">
              <h3>{{ 'analytics.efficiencyBreakdown' | translate }}</h3>
              <div class="breakdown-items">
                <div class="breakdown-item">
                  <div class="breakdown-header">
                    <span>{{ 'analytics.energyUtilization' | translate }}</span>
                    <span class="breakdown-score">{{ getUtilizationScore(kpisData) }}%</span>
                  </div>
                  <div class="breakdown-bar">
                    <div 
                      class="breakdown-fill" 
                      [style.width.%]="getUtilizationScore(kpisData)"
                      [class]="getBarClass(getUtilizationScore(kpisData))"
                    ></div>
                  </div>
                </div>

                <div class="breakdown-item">
                  <div class="breakdown-header">
                    <span>{{ 'analytics.peakEfficiency' | translate }}</span>
                    <span class="breakdown-score">{{ getPeakEfficiency(kpisData) }}%</span>
                  </div>
                  <div class="breakdown-bar">
                    <div 
                      class="breakdown-fill" 
                      [style.width.%]="getPeakEfficiency(kpisData)"
                      [class]="getBarClass(getPeakEfficiency(kpisData))"
                    ></div>
                  </div>
                </div>

                <div class="breakdown-item">
                  <div class="breakdown-header">
                    <span>{{ 'analytics.sensorCoverage' | translate }}</span>
                    <span class="breakdown-score">{{ getSensorCoverage(kpisData) }}%</span>
                  </div>
                  <div class="breakdown-bar">
                    <div 
                      class="breakdown-fill" 
                      [style.width.%]="getSensorCoverage(kpisData)"
                      [class]="getBarClass(getSensorCoverage(kpisData))"
                    ></div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div *ngIf="(loading$ | async) === false && !kpisData" class="no-data">
            <mat-icon>analytics</mat-icon>
            <p>{{ 'analytics.noKPIData' | translate }}</p>
          </div>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [
    `
      .efficiency-container {
        padding: 24px;
      }

      mat-card-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 32px;
      }

      .header-actions {
        display: flex;
        align-items: center;
        gap: 16px;
      }

      .period-select {
        min-width: 150px;
        margin: 0;
      }

      .loading {
        display: flex;
        justify-content: center;
        align-items: center;
        padding: 48px;
      }

      .kpis-container {
        display: flex;
        flex-direction: column;
        gap: 32px;
      }

      .efficiency-score-card {
        display: flex;
        flex-direction: column;
        align-items: center;
        padding: 32px;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        border-radius: 16px;
      }

      .score-circle {
        width: 200px;
        height: 200px;
        border-radius: 50%;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        background: white;
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
        margin-bottom: 24px;
      }

      .score-circle.excellent {
        border: 8px solid #4caf50;
      }

      .score-circle.good {
        border: 8px solid #8bc34a;
      }

      .score-circle.average {
        border: 8px solid #ff9800;
      }

      .score-circle.poor {
        border: 8px solid #f44336;
      }

      .score-value {
        font-size: 64px;
        font-weight: 700;
        color: #212121;
        line-height: 1;
      }

      .score-label {
        font-size: 16px;
        color: #757575;
        text-transform: uppercase;
        letter-spacing: 1px;
        margin-top: 8px;
      }

      .score-status mat-chip {
        font-size: 16px;
        padding: 8px 24px;
        height: auto;
      }

      .chip-excellent {
        background-color: #4caf50 !important;
        color: white !important;
      }

      .chip-good {
        background-color: #8bc34a !important;
        color: white !important;
      }

      .chip-average {
        background-color: #ff9800 !important;
        color: white !important;
      }

      .chip-poor {
        background-color: #f44336 !important;
        color: white !important;
      }

      .kpi-cards {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
        gap: 16px;
      }

      .kpi-card {
        display: flex;
        gap: 16px;
        padding: 20px;
        background-color: #f5f5f5;
        border-radius: 12px;
        transition: transform 0.2s;
      }

      .kpi-card:hover {
        transform: translateY(-4px);
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
      }

      .kpi-icon mat-icon {
        font-size: 40px;
        width: 40px;
        height: 40px;
      }

      .kpi-content {
        display: flex;
        flex-direction: column;
        gap: 4px;
      }

      .kpi-label {
        font-size: 14px;
        color: #757575;
      }

      .kpi-value {
        font-size: 24px;
        font-weight: 600;
        color: #212121;
      }

      .efficiency-breakdown {
        background-color: #fafafa;
        padding: 24px;
        border-radius: 12px;
      }

      .efficiency-breakdown h3 {
        margin: 0 0 24px 0;
        font-size: 20px;
        font-weight: 500;
      }

      .breakdown-items {
        display: flex;
        flex-direction: column;
        gap: 20px;
      }

      .breakdown-item {
        display: flex;
        flex-direction: column;
        gap: 8px;
      }

      .breakdown-header {
        display: flex;
        justify-content: space-between;
        font-size: 14px;
      }

      .breakdown-score {
        font-weight: 600;
        color: #1976d2;
      }

      .breakdown-bar {
        height: 8px;
        background-color: #e0e0e0;
        border-radius: 4px;
        overflow: hidden;
      }

      .breakdown-fill {
        height: 100%;
        transition: width 0.5s ease;
        border-radius: 4px;
      }

      .breakdown-fill.excellent {
        background-color: #4caf50;
      }

      .breakdown-fill.good {
        background-color: #8bc34a;
      }

      .breakdown-fill.average {
        background-color: #ff9800;
      }

      .breakdown-fill.poor {
        background-color: #f44336;
      }

      .no-data {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 48px;
        color: #9e9e9e;
      }

      .no-data mat-icon {
        font-size: 64px;
        width: 64px;
        height: 64px;
        margin-bottom: 16px;
      }

      @media (max-width: 768px) {
        .efficiency-container {
          padding: 16px;
        }

        mat-card-header {
          flex-direction: column;
          align-items: flex-start;
          gap: 16px;
        }

        .score-circle {
          width: 150px;
          height: 150px;
        }

        .score-value {
          font-size: 48px;
        }

        .kpi-cards {
          grid-template-columns: 1fr;
        }
      }
    `,
  ],
})
export class EfficiencyScoreComponent implements OnInit, OnDestroy {
  private store = inject(Store);
  private authService = inject(AuthService);
  private destroy$ = new Subject<void>();

  kpis$ = this.store.select(AnalyticsSelectors.selectKPIs);
  loading$ = this.store.select(AnalyticsSelectors.selectAnalyticsLoading);

  kpisData: any = null;
  selectedPeriod: string = '7d';

  ngOnInit(): void {
    this.loadKPIs();
    this.subscribeToKPIs();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  subscribeToKPIs(): void {
    this.kpis$.pipe(takeUntil(this.destroy$)).subscribe((data) => {
      this.kpisData = data;
    });
  }

  loadKPIs(): void {
    this.authService.getCurrentUser().subscribe((user) => {
      if (user?.tenantId) {
        this.store.dispatch(
          AnalyticsActions.loadKPIs({
            tenantId: user.tenantId.toString(),
            period: this.selectedPeriod,
          })
        );
      }
    });
  }

  getScoreClass(score: number): string {
    if (score >= 80) return 'excellent';
    if (score >= 60) return 'good';
    if (score >= 40) return 'average';
    return 'poor';
  }

  getChipClass(score: number): string {
    if (score >= 80) return 'chip-excellent';
    if (score >= 60) return 'chip-good';
    if (score >= 40) return 'chip-average';
    return 'chip-poor';
  }

  getBarClass(score: number): string {
    if (score >= 80) return 'excellent';
    if (score >= 60) return 'good';
    if (score >= 40) return 'average';
    return 'poor';
  }

  getScoreStatus(score: number): string {
    if (score >= 80) return 'analytics.excellent';
    if (score >= 60) return 'analytics.good';
    if (score >= 40) return 'analytics.average';
    return 'analytics.poor';
  }

  getUtilizationScore(kpis: any): number {
    if (!kpis.averageConsumption || !kpis.peakConsumption) return 0;
    return Math.min(100, (kpis.averageConsumption / kpis.peakConsumption) * 100);
  }

  getPeakEfficiency(kpis: any): number {
    return kpis.efficiency || 0;
  }

  getSensorCoverage(kpis: any): number {
    const maxSensors = 10;
    return Math.min(100, (kpis.activeSensors / maxSensors) * 100);
  }
}
