import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatBadgeModule } from '@angular/material/badge';
import { MatButtonModule } from '@angular/material/button';
import { TranslateModule } from '@ngx-translate/core';
import { RecentAlert } from '../../store/dashboard.actions';

@Component({
  selector: 'app-recent-alerts',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatCardModule,
    MatListModule,
    MatIconModule,
    MatBadgeModule,
    MatButtonModule,
    TranslateModule
  ],
  template: `
    <mat-card class="alerts-card">
      <mat-card-header>
        <div class="alerts-header">
          <div class="title-section">
            <div class="icon-wrapper">
              <mat-icon [matBadge]="alerts.length" matBadgeColor="warn" [matBadgeHidden]="alerts.length === 0">notifications_active</mat-icon>
            </div>
            <h3>{{ 'dashboard.recentAlerts' | translate }}</h3>
          </div>
          <a mat-button routerLink="/alerts" color="primary">
            {{ 'common.viewAll' | translate }}
            <mat-icon>arrow_forward</mat-icon>
          </a>
        </div>
      </mat-card-header>
      <mat-card-content>
        <mat-list *ngIf="!loading && alerts.length > 0">
          <mat-list-item *ngFor="let alert of alerts; let last = last" [class]="'alert-item ' + alert.severity.toLowerCase()">
            <div class="alert-content">
              <div class="alert-header">
                <mat-icon [class]="'severity-icon ' + alert.severity.toLowerCase()">
                  {{ getSeverityIcon(alert.severity) }}
                </mat-icon>
                <span [class]="'severity-badge ' + alert.severity.toLowerCase()">
                  {{ 'alerts.severity.' + alert.severity.toLowerCase() | translate }}
                </span>
                <span class="alert-time">{{ getRelativeTime(alert.timestamp) }}</span>
              </div>
              <div class="alert-message">
                <strong>{{ alert.sensorName }}</strong>
                <p>{{ alert.message }}</p>
              </div>
            </div>
            <mat-divider *ngIf="!last"></mat-divider>
          </mat-list-item>
        </mat-list>

        <div class="alerts-loading" *ngIf="loading">
          <mat-icon class="spin">refresh</mat-icon>
          <p>{{ 'common.loading' | translate }}</p>
        </div>

        <div class="alerts-empty" *ngIf="!loading && alerts.length === 0">
          <mat-icon>check_circle</mat-icon>
          <p>{{ 'dashboard.noRecentAlerts' | translate }}</p>
        </div>
      </mat-card-content>
    </mat-card>
  `,
  styles: [`
    .alerts-card {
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

    .alerts-header {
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

    .icon-wrapper {
      flex-shrink: 0;
      position: relative;
    }

    .icon-wrapper mat-icon {
      font-size: 0 !important;
    }

    .icon-wrapper mat-icon::before {
      font-size: 28px;
    }

    .title-section mat-icon {
      color: var(--color-warning);
      font-size: 28px;
      width: 28px;
      height: 28px;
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

    .alerts-header a {
      flex-shrink: 0;
    }

    mat-card-content {
      flex: 1;
      padding: 0;
      overflow-y: auto;
      max-height: 500px;
    }

    mat-list {
      padding: 0;
    }

    .alert-item {
      padding: 16px 20px;
      cursor: pointer;
      transition: background-color 0.2s;
      height: auto !important;
    }

    .alert-item:hover {
      background-color: #f5f5f5;
    }

    .alert-item.critical {
      border-left: 4px solid #f44336;
    }

    .alert-item.high {
      border-left: 4px solid #ff9800;
    }

    .alert-item.medium {
      border-left: 4px solid #ffc107;
    }

    .alert-item.low {
      border-left: 4px solid #2196f3;
    }

    .alert-content {
      width: 100%;
    }

    .alert-header {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 8px;
    }

    .severity-icon {
      font-size: 20px;
      width: 20px;
      height: 20px;
    }

    .severity-icon.critical {
      color: #f44336;
    }

    .severity-icon.high {
      color: #ff9800;
    }

    .severity-icon.medium {
      color: #ffc107;
    }

    .severity-icon.low {
      color: #2196f3;
    }

    .severity-badge {
      padding: 2px 8px;
      border-radius: 12px;
      font-size: 11px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .severity-badge.critical {
      background-color: #ffebee;
      color: #c62828;
    }

    .severity-badge.high {
      background-color: #fff3e0;
      color: #e65100;
    }

    .severity-badge.medium {
      background-color: #fffde7;
      color: #f57f17;
    }

    .severity-badge.low {
      background-color: #e3f2fd;
      color: #1565c0;
    }

    .alert-time {
      margin-left: auto;
      font-size: 12px;
      color: #999;
    }

    .alert-message {
      padding-left: 28px;
    }

    .alert-message strong {
      font-size: 14px;
      color: #333;
      display: block;
      margin-bottom: 4px;
    }

    .alert-message p {
      margin: 0;
      font-size: 13px;
      color: #666;
      line-height: 1.4;
    }

    .alerts-loading,
    .alerts-empty {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 60px 20px;
      color: #999;
    }

    .alerts-loading mat-icon,
    .alerts-empty mat-icon {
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

    .alerts-empty mat-icon {
      color: #4caf50;
    }

    /* Responsive */
    @media (max-width: 600px) {
      .alert-item {
        padding: 12px 16px;
      }

      .alert-message {
        padding-left: 0;
      }
    }
  `]
})
export class RecentAlertsComponent {
  @Input() alerts: RecentAlert[] = [];
  @Input() loading: boolean = false;

  getSeverityIcon(severity: string): string {
    const icons: { [key: string]: string } = {
      'CRITICAL': 'error',
      'HIGH': 'warning',
      'MEDIUM': 'info',
      'LOW': 'help'
    };
    return icons[severity] || 'info';
  }

  getRelativeTime(timestamp: Date): string {
    const now = new Date();
    const alertTime = new Date(timestamp);
    const diffMs = now.getTime() - alertTime.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays}d ago`;
  }
}
