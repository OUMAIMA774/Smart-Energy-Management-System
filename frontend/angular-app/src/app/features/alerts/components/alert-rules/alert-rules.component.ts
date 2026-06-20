import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Store } from '@ngrx/store';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatChipsModule } from '@angular/material/chips';
import { TranslateModule } from '@ngx-translate/core';
import * as AlertsActions from '../../store/alerts.actions';
import * as AlertsSelectors from '../../store/alerts.selectors';
import { AlertRule } from '../../store/alerts.actions';
import { AuthService } from '../../../../core/services/auth.service';

@Component({
  selector: 'app-alert-rules',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatCardModule,
    MatTableModule,
    MatPaginatorModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatSlideToggleModule,
    MatChipsModule,
    TranslateModule,
  ],
  template: `
    <div class="alert-rules-container">
      <mat-card>
        <mat-card-header>
          <mat-card-title>{{ 'alerts.rules' | translate }}</mat-card-title>
          <button mat-raised-button color="primary" (click)="openCreateDialog()">
            <mat-icon>add</mat-icon>
            {{ 'alerts.createRule' | translate }}
          </button>
        </mat-card-header>

        <mat-card-content>
          <div *ngIf="loading$ | async" class="loading">
            <mat-spinner diameter="50"></mat-spinner>
          </div>

          <div *ngIf="(loading$ | async) === false" class="table-container">
            <table mat-table [dataSource]="(alertRules$ | async) || []">
              <!-- Name Column -->
              <ng-container matColumnDef="name">
                <th mat-header-cell *matHeaderCellDef>{{ 'common.name' | translate }}</th>
                <td mat-cell *matCellDef="let rule">{{ rule.name }}</td>
              </ng-container>

              <!-- Description Column -->
              <ng-container matColumnDef="description">
                <th mat-header-cell *matHeaderCellDef>{{ 'common.description' | translate }}</th>
                <td mat-cell *matCellDef="let rule">{{ rule.description }}</td>
              </ng-container>

              <!-- Condition Column -->
              <ng-container matColumnDef="condition">
                <th mat-header-cell *matHeaderCellDef>{{ 'alerts.condition' | translate }}</th>
                <td mat-cell *matCellDef="let rule">
                  {{ rule.conditionType }}
                  <span *ngIf="rule.threshold"> ({{ rule.operator }} {{ rule.threshold }})</span>
                </td>
              </ng-container>

              <!-- Severity Column -->
              <ng-container matColumnDef="severity">
                <th mat-header-cell *matHeaderCellDef>{{ 'alerts.severity' | translate }}</th>
                <td mat-cell *matCellDef="let rule">
                  <mat-chip [class]="getSeverityClass(rule.severity)">
                    {{ 'alerts.severity.' + rule.severity.toLowerCase() | translate }}
                  </mat-chip>
                </td>
              </ng-container>

              <!-- Enabled Column -->
              <ng-container matColumnDef="enabled">
                <th mat-header-cell *matHeaderCellDef>{{ 'alerts.enabled' | translate }}</th>
                <td mat-cell *matCellDef="let rule">
                  <mat-chip [class]="rule.enabled ? 'chip-enabled' : 'chip-disabled'">
                    {{ (rule.enabled ? 'common.yes' : 'common.no') | translate }}
                  </mat-chip>
                </td>
              </ng-container>

              <!-- Actions Column -->
              <ng-container matColumnDef="actions">
                <th mat-header-cell *matHeaderCellDef>{{ 'common.actions' | translate }}</th>
                <td mat-cell *matCellDef="let rule">
                  <button mat-icon-button (click)="editRule(rule)">
                    <mat-icon>edit</mat-icon>
                  </button>
                  <button mat-icon-button color="warn" (click)="deleteRule(rule.id)">
                    <mat-icon>delete</mat-icon>
                  </button>
                </td>
              </ng-container>

              <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
              <tr mat-row *matRowDef="let row; columns: displayedColumns"></tr>
            </table>
          </div>

          <mat-paginator
            *ngIf="pagination$ | async as pagination"
            [length]="pagination.totalElements"
            [pageSize]="pagination.pageSize"
            [pageIndex]="pagination.currentPage"
            [pageSizeOptions]="[5, 10, 25, 50]"
            (page)="onPageChange($event)"
          ></mat-paginator>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [
    `
      .alert-rules-container {
        padding: 24px;
      }

      mat-card-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 24px;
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

      table {
        width: 100%;
      }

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

      .chip-enabled {
        background-color: #4caf50 !important;
        color: white !important;
      }

      .chip-disabled {
        background-color: #9e9e9e !important;
        color: white !important;
      }

      @media (max-width: 768px) {
        .alert-rules-container {
          padding: 16px;
        }

        mat-card-header {
          flex-direction: column;
          align-items: flex-start;
          gap: 16px;
        }
      }
    `,
  ],
})
export class AlertRulesComponent implements OnInit, OnDestroy {
  private store = inject(Store);
  private authService = inject(AuthService);
  private dialog = inject(MatDialog);
  private destroy$ = new Subject<void>();

  alertRules$ = this.store.select(AlertsSelectors.selectAlertRules);
  loading$ = this.store.select(AlertsSelectors.selectAlertsLoading);
  pagination$ = this.store.select(AlertsSelectors.selectAlertsPagination);

  displayedColumns = ['name', 'description', 'condition', 'severity', 'enabled', 'actions'];
  currentPage = 0;
  pageSize = 10;
  tenantId?: string;

  ngOnInit(): void {
    this.authService.getCurrentUser().subscribe((user) => {
      if (user?.tenantId) {
        this.tenantId = user.tenantId;
        this.loadRules();
      }
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadRules(): void {
    if (this.tenantId) {
      this.store.dispatch(
        AlertsActions.loadAlertRules({
          page: this.currentPage,
          size: this.pageSize,
          tenantId: this.tenantId,
        })
      );
    }
  }

  onPageChange(event: PageEvent): void {
    this.currentPage = event.pageIndex;
    this.pageSize = event.pageSize;
    this.loadRules();
  }

  openCreateDialog(): void {
    // TODO: Open dialog to create alert rule
    console.log('Create rule dialog');
  }

  editRule(rule: AlertRule): void {
    // TODO: Open dialog to edit alert rule
    console.log('Edit rule', rule);
  }

  deleteRule(id: string): void {
    if (confirm('Are you sure you want to delete this alert rule?')) {
      this.store.dispatch(AlertsActions.deleteAlertRule({ id }));
    }
  }

  getSeverityClass(severity: string): string {
    return `chip-${severity.toLowerCase()}`;
  }
}
