import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Store } from '@ngrx/store';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatChipsModule } from '@angular/material/chips';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatDividerModule } from '@angular/material/divider';
import { MatBadgeModule } from '@angular/material/badge';
import { TranslateModule } from '@ngx-translate/core';
import * as AlertsActions from '../../store/alerts.actions';
import * as AlertsSelectors from '../../store/alerts.selectors';
import { Recommendation } from '../../store/alerts.actions';
import { AuthService } from '../../../../core/services/auth.service';

@Component({
  selector: 'app-recommendations',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatChipsModule,
    MatExpansionModule,
    MatDividerModule,
    MatBadgeModule,
    TranslateModule,
  ],
  template: `
    <div class="recommendations-container">
      <mat-card>
        <mat-card-header>
          <mat-card-title>
            <div class="header-title">
              <span>{{ 'alerts.recommendations' | translate }}</span>
              <mat-chip *ngIf="highPriorityCount$ | async as count" class="priority-badge">
                {{ count }} {{ 'alerts.highPriority' | translate }}
              </mat-chip>
            </div>
          </mat-card-title>
        </mat-card-header>

        <mat-card-content>
          <div *ngIf="loading$ | async" class="loading">
            <mat-spinner diameter="50"></mat-spinner>
          </div>

          <div *ngIf="(loading$ | async) === false">
            <mat-accordion *ngIf="(recommendations$ | async)?.length; else noData">
              <mat-expansion-panel
                *ngFor="let recommendation of recommendations$ | async"
                class="recommendation-panel"
              >
                <mat-expansion-panel-header>
                  <mat-panel-title>
                    <div class="panel-title">
                      <mat-icon [class]="getTypeIconClass(recommendation.type)">
                        {{ getTypeIcon(recommendation.type) }}
                      </mat-icon>
                      <span>{{ recommendation.title }}</span>
                    </div>
                  </mat-panel-title>
                  <mat-panel-description>
                    <mat-chip [class]="getPriorityClass(recommendation.priority)">
                      {{ 'alerts.priority.' + recommendation.priority.toLowerCase() | translate }}
                    </mat-chip>
                    <mat-chip [class]="getStatusClass(recommendation.status)">
                      {{ 'alerts.recommendationStatus.' + recommendation.status.toLowerCase() | translate }}
                    </mat-chip>
                  </mat-panel-description>
                </mat-expansion-panel-header>

                <div class="recommendation-content">
                  <p class="description">{{ recommendation.description }}</p>

                  <mat-divider></mat-divider>

                  <!-- Sensor Info -->
                  <div class="info-section" *ngIf="recommendation.sensorName">
                    <h4>{{ 'alerts.affectedSensor' | translate }}</h4>
                    <p>{{ recommendation.sensorName }}</p>
                  </div>

                  <!-- Action Steps -->
                  <div class="info-section">
                    <h4>{{ 'alerts.actionSteps' | translate }}</h4>
                    <ol class="action-steps">
                      <li *ngFor="let step of recommendation.actionSteps">{{ step }}</li>
                    </ol>
                  </div>

                  <mat-divider></mat-divider>

                  <!-- Estimated Savings -->
                  <div class="savings-section">
                    <h4>{{ 'alerts.estimatedSavings' | translate }}</h4>
                    <div class="savings-grid">
                      <div class="saving-card">
                        <mat-icon>bolt</mat-icon>
                        <div class="saving-info">
                          <span class="saving-label">{{ 'alerts.energySavings' | translate }}</span>
                          <span class="saving-value">{{ recommendation.estimatedSavings.kwh | number: '1.2-2' }} kWh</span>
                        </div>
                      </div>

                      <div class="saving-card">
                        <mat-icon>percent</mat-icon>
                        <div class="saving-info">
                          <span class="saving-label">{{ 'alerts.percentageSavings' | translate }}</span>
                          <span class="saving-value">{{ recommendation.estimatedSavings.percentage | number: '1.1-1' }}%</span>
                        </div>
                      </div>

                      <div class="saving-card">
                        <mat-icon>attach_money</mat-icon>
                        <div class="saving-info">
                          <span class="saving-label">{{ 'alerts.costSavings' | translate }}</span>
                          <span class="saving-value">\${{ recommendation.estimatedSavings.cost | number: '1.2-2' }}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <mat-divider></mat-divider>

                  <!-- Implementation Effort -->
                  <div class="info-section">
                    <h4>{{ 'alerts.implementationEffort' | translate }}</h4>
                    <mat-chip [class]="getEffortClass(recommendation.implementationEffort)">
                      {{ 'alerts.effort.' + recommendation.implementationEffort.toLowerCase() | translate }}
                    </mat-chip>
                  </div>

                  <!-- Metadata -->
                  <div class="info-section metadata">
                    <div>
                      <strong>{{ 'alerts.detectedAt' | translate }}:</strong>
                      {{ recommendation.detectedAt | date: 'medium' }}
                    </div>
                    <div *ngIf="recommendation.completedAt">
                      <strong>{{ 'alerts.completedAt' | translate }}:</strong>
                      {{ recommendation.completedAt | date: 'medium' }}
                    </div>
                  </div>
                </div>
              </mat-expansion-panel>
            </mat-accordion>

            <ng-template #noData>
              <div class="no-data">
                <mat-icon>lightbulb</mat-icon>
                <p>{{ 'alerts.noRecommendations' | translate }}</p>
              </div>
            </ng-template>
          </div>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [
    `
      .recommendations-container {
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

      .priority-badge {
        background-color: #ff9800 !important;
        color: white !important;
      }

      .loading {
        display: flex;
        justify-content: center;
        align-items: center;
        padding: 48px;
      }

      mat-accordion {
        display: flex;
        flex-direction: column;
        gap: 16px;
      }

      .recommendation-panel {
        border: 1px solid #e0e0e0;
      }

      .panel-title {
        display: flex;
        align-items: center;
        gap: 12px;
        font-weight: 500;
      }

      mat-panel-description {
        display: flex;
        gap: 8px;
      }

      .recommendation-content {
        padding: 16px;
      }

      .description {
        font-size: 16px;
        color: #424242;
        margin-bottom: 16px;
      }

      .info-section {
        margin: 16px 0;
      }

      .info-section h4 {
        margin: 0 0 12px 0;
        font-size: 14px;
        font-weight: 500;
        color: #757575;
        text-transform: uppercase;
      }

      .action-steps {
        margin: 0;
        padding-left: 24px;
      }

      .action-steps li {
        margin-bottom: 8px;
        color: #424242;
      }

      .savings-section {
        margin: 16px 0;
      }

      .savings-section h4 {
        margin: 0 0 16px 0;
        font-size: 14px;
        font-weight: 500;
        color: #757575;
        text-transform: uppercase;
      }

      .savings-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
        gap: 16px;
      }

      .saving-card {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 16px;
        background-color: #f5f5f5;
        border-radius: 8px;
      }

      .saving-card mat-icon {
        font-size: 32px;
        width: 32px;
        height: 32px;
        color: #4caf50;
      }

      .saving-info {
        display: flex;
        flex-direction: column;
      }

      .saving-label {
        font-size: 12px;
        color: #757575;
      }

      .saving-value {
        font-size: 20px;
        font-weight: 600;
        color: #212121;
      }

      .metadata {
        font-size: 14px;
        color: #757575;
        display: flex;
        gap: 24px;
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

      /* Chips */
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

      .chip-in_progress {
        background-color: #ff9800 !important;
        color: white !important;
      }

      .chip-completed {
        background-color: #4caf50 !important;
        color: white !important;
      }

      .chip-dismissed {
        background-color: #9e9e9e !important;
        color: white !important;
      }

      /* Icons */
      .icon-efficiency {
        color: #4caf50;
      }

      .icon-maintenance {
        color: #ff9800;
      }

      .icon-cost_saving {
        color: #2196f3;
      }

      .icon-peak_reduction {
        color: #f44336;
      }

      @media (max-width: 768px) {
        .recommendations-container {
          padding: 16px;
        }

        .savings-grid {
          grid-template-columns: 1fr;
        }

        .metadata {
          flex-direction: column;
          gap: 8px;
        }
      }
    `,
  ],
})
export class RecommendationsComponent implements OnInit, OnDestroy {
  private store = inject(Store);
  private authService = inject(AuthService);
  private destroy$ = new Subject<void>();

  recommendations$ = this.store.select(AlertsSelectors.selectRecommendations);
  highPriorityCount$ = this.store.select(AlertsSelectors.selectHighPriorityRecommendations);
  loading$ = this.store.select(AlertsSelectors.selectAlertsLoading);

  ngOnInit(): void {
    this.authService.getCurrentUser().subscribe((user) => {
      if (user?.tenantId) {
        this.store.dispatch(
          AlertsActions.loadRecommendations({
            tenantId: user.tenantId,
          })
        );
      }
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  getPriorityClass(priority: string): string {
    return `chip-${priority.toLowerCase()}`;
  }

  getStatusClass(status: string): string {
    return `chip-${status.toLowerCase()}`;
  }

  getEffortClass(effort: string): string {
    return `chip-${effort.toLowerCase()}`;
  }

  getTypeIcon(type: string): string {
    const icons: { [key: string]: string } = {
      EFFICIENCY: 'energy_savings_leaf',
      MAINTENANCE: 'build',
      COST_SAVING: 'savings',
      PEAK_REDUCTION: 'trending_down',
    };
    return icons[type] || 'lightbulb';
  }

  getTypeIconClass(type: string): string {
    return `icon-${type.toLowerCase()}`;
  }
}
