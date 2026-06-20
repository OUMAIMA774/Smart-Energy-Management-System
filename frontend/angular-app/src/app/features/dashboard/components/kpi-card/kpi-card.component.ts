import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-kpi-card',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatIconModule,
    TranslateModule
  ],
  template: `
    <div class="kpi-card" [class.loading]="loading">
      <div class="kpi-icon-wrapper" [attr.data-color]="iconColor">
        <mat-icon class="kpi-icon">{{ icon }}</mat-icon>
      </div>
      <div class="kpi-content">
        <div class="kpi-title">{{ title | translate }}</div>
        <div class="kpi-value" *ngIf="!loading">
          <span class="value">{{ value | number: format }}</span>
          <span class="unit" *ngIf="unit">{{ unit }}</span>
        </div>
        <div class="kpi-skeleton" *ngIf="loading">
          <div class="skeleton-line"></div>
        </div>
      </div>
      <div class="kpi-trend" *ngIf="!loading && trend !== undefined">
        <mat-icon class="trend-icon" [class.positive]="trend >= 0" [class.negative]="trend < 0">
          {{ trend >= 0 ? 'trending_up' : 'trending_down' }}
        </mat-icon>
        <span class="trend-value" [class.positive]="trend >= 0" [class.negative]="trend < 0">
          {{ trend >= 0 ? '+' : '' }}{{ trend | number: '1.0-1' }}%
        </span>
      </div>
    </div>
  `,
  styles: [`
    .kpi-card {
      display: flex;
      align-items: center;
      gap: var(--spacing-lg);
      background: var(--color-surface);
      border-radius: var(--radius-xl);
      padding: var(--spacing-xl);
      box-shadow: var(--shadow-md);
      transition: all var(--transition-base);
      position: relative;
      overflow: hidden;
      height: 100%;
      min-height: 140px;
    }

    .kpi-card::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 3px;
      background: linear-gradient(90deg, var(--color-primary), var(--color-accent));
      transform: scaleX(0);
      transform-origin: left;
      transition: transform var(--transition-base);
    }

    .kpi-card:hover {
      transform: translateY(-4px);
      box-shadow: var(--shadow-lg);
    }

    .kpi-card:hover::before {
      transform: scaleX(1);
    }

    .kpi-card.loading {
      opacity: 0.6;
    }

    .kpi-icon-wrapper {
      flex-shrink: 0;
      width: 64px;
      height: 64px;
      border-radius: var(--radius-lg);
      display: flex;
      align-items: center;
      justify-content: center;
      position: relative;
      transition: transform var(--transition-base);
    }

    .kpi-card:hover .kpi-icon-wrapper {
      transform: scale(1.05) rotate(5deg);
    }

    .kpi-icon-wrapper[data-color="primary"] {
      background: linear-gradient(135deg, var(--color-primary-soft) 0%, var(--color-primary-light) 100%);
    }

    .kpi-icon-wrapper[data-color="success"] {
      background: linear-gradient(135deg, #E8FCF8 0%, var(--color-primary-light) 100%);
    }

    .kpi-icon-wrapper[data-color="warning"] {
      background: linear-gradient(135deg, #FFF4E6 0%, #FFE0B2 100%);
    }

    .kpi-icon-wrapper[data-color="danger"] {
      background: linear-gradient(135deg, #FFE6E6 0%, #FFCDD2 100%);
    }

    .kpi-icon-wrapper[data-color="info"] {
      background: linear-gradient(135deg, #E3F2FD 0%, #BBDEFB 100%);
    }

    .kpi-icon {
      font-size: 32px;
      width: 32px;
      height: 32px;
      color: var(--color-secondary-dark);
    }

    .kpi-icon-wrapper[data-color="primary"] .kpi-icon {
      color: var(--color-primary-dark);
    }

    .kpi-icon-wrapper[data-color="success"] .kpi-icon {
      color: var(--color-success);
    }

    .kpi-icon-wrapper[data-color="warning"] .kpi-icon {
      color: var(--color-warning);
    }

    .kpi-icon-wrapper[data-color="danger"] .kpi-icon {
      color: var(--color-danger);
    }

    .kpi-icon-wrapper[data-color="info"] .kpi-icon {
      color: var(--color-info);
    }

    .kpi-content {
      flex: 1;
      min-width: 0;
    }

    .kpi-title {
      font-size: var(--font-size-xs);
      font-weight: 700;
      color: var(--color-text-secondary);
      text-transform: uppercase;
      letter-spacing: 1px;
      margin-bottom: var(--spacing-sm);
      line-height: 1.4;
      overflow: hidden;
      text-overflow: ellipsis;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
    }

    .kpi-value {
      display: flex;
      align-items: baseline;
      gap: var(--spacing-sm);
    }

    .value {
      font-size: var(--font-size-3xl);
      font-weight: 700;
      color: var(--color-text-primary);
      line-height: 1;
    }

    .unit {
      font-size: var(--font-size-lg);
      font-weight: 500;
      color: var(--color-text-secondary);
    }

    .kpi-skeleton {
      padding: var(--spacing-md) 0;
    }

    .skeleton-line {
      height: 32px;
      background: var(--color-border);
      border-radius: var(--radius-sm);
      width: 120px;
      animation: skeleton-loading 1.5s ease-in-out infinite;
    }

    @keyframes skeleton-loading {
      0%, 100% { opacity: 0.4; }
      50% { opacity: 0.8; }
    }

    .kpi-trend {
      position: absolute;
      top: var(--spacing-md);
      right: var(--spacing-md);
      display: flex;
      align-items: center;
      gap: var(--spacing-xs);
      padding: var(--spacing-xs) var(--spacing-sm);
      background: var(--color-surface-alt);
      border-radius: var(--radius-md);
      font-size: var(--font-size-xs);
      font-weight: 600;
    }

    .trend-icon {
      font-size: 16px;
      width: 16px;
      height: 16px;
    }

    .trend-icon.positive,
    .trend-value.positive {
      color: var(--color-success);
    }

    .trend-icon.negative,
    .trend-value.negative {
      color: var(--color-danger);
    }

    /* Responsive */
    @media (max-width: 768px) {
      .kpi-card {
        padding: var(--spacing-lg);
        min-height: 120px;
      }

      .kpi-icon-wrapper {
        width: 56px;
        height: 56px;
      }

      .kpi-icon {
        font-size: 28px;
        width: 28px;
        height: 28px;
      }

      .value {
        font-size: var(--font-size-2xl);
      }

      .unit {
        font-size: var(--font-size-base);
      }
    }
  `]
})
export class KpiCardComponent {
  @Input() title: string = '';
  @Input() value: number = 0;
  @Input() unit: string = '';
  @Input() icon: string = 'analytics';
  @Input() iconColor: 'primary' | 'success' | 'warning' | 'danger' | 'info' = 'primary';
  @Input() format: string = '1.0-2';
  @Input() trend?: number;
  @Input() trendLabel: string = 'dashboard.vsLastWeek';
  @Input() loading: boolean = false;
}
