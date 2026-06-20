import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Store } from '@ngrx/store';
import { Observable, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { TranslateModule } from '@ngx-translate/core';
import * as AdminActions from '../../store/admin.actions';
import { Tenant } from '../../store/admin.actions';
import {
  selectTenants,
  selectTenantsPagination,
  selectAdminLoading,
} from '../../store/admin.selectors';

@Component({
  selector: 'app-tenant-management',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatTableModule,
    MatPaginatorModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatCheckboxModule,
    MatCardModule,
    MatProgressSpinnerModule,
    MatTooltipModule,
    TranslateModule,
  ],
  template: `
    <div class="tenant-management-container">
      <mat-card>
        <mat-card-header>
          <mat-card-title>{{ 'admin.tenantManagement' | translate }}</mat-card-title>
          <button mat-raised-button color="primary" (click)="openCreateDialog()">
            <mat-icon>add</mat-icon>
            {{ 'admin.createTenant' | translate }}
          </button>
        </mat-card-header>

        <mat-card-content>
          <div *ngIf="loading$ | async" class="loading-container">
            <mat-spinner></mat-spinner>
          </div>

          <div *ngIf="!(loading$ | async)" class="table-container">
            <table mat-table [dataSource]="(tenants$ | async) || []">
              <!-- Name Column -->
              <ng-container matColumnDef="name">
                <th mat-header-cell *matHeaderCellDef>{{ 'admin.tenantName' | translate }}</th>
                <td mat-cell *matCellDef="let tenant">{{ tenant.name }}</td>
              </ng-container>

              <!-- Contact Email Column -->
              <ng-container matColumnDef="contactEmail">
                <th mat-header-cell *matHeaderCellDef>{{ 'admin.contactEmail' | translate }}</th>
                <td mat-cell *matCellDef="let tenant">{{ tenant.contactEmail }}</td>
              </ng-container>

              <!-- Contact Phone Column -->
              <ng-container matColumnDef="contactPhone">
                <th mat-header-cell *matHeaderCellDef>{{ 'admin.contactPhone' | translate }}</th>
                <td mat-cell *matCellDef="let tenant">{{ tenant.contactPhone }}</td>
              </ng-container>

              <!-- Max Sensors Column -->
              <ng-container matColumnDef="maxSensors">
                <th mat-header-cell *matHeaderCellDef>{{ 'admin.maxSensors' | translate }}</th>
                <td mat-cell *matCellDef="let tenant">{{ tenant.maxSensors }}</td>
              </ng-container>

              <!-- Max Users Column -->
              <ng-container matColumnDef="maxUsers">
                <th mat-header-cell *matHeaderCellDef>{{ 'admin.maxUsers' | translate }}</th>
                <td mat-cell *matCellDef="let tenant">{{ tenant.maxUsers }}</td>
              </ng-container>

              <!-- Status Column -->
              <ng-container matColumnDef="enabled">
                <th mat-header-cell *matHeaderCellDef>{{ 'admin.status' | translate }}</th>
                <td mat-cell *matCellDef="let tenant">
                  <mat-chip [class]="tenant.enabled ? 'status-active' : 'status-inactive'">
                    {{ (tenant.enabled ? 'admin.active' : 'admin.inactive') | translate }}
                  </mat-chip>
                </td>
              </ng-container>

              <!-- Created At Column -->
              <ng-container matColumnDef="createdAt">
                <th mat-header-cell *matHeaderCellDef>{{ 'admin.createdAt' | translate }}</th>
                <td mat-cell *matCellDef="let tenant">{{ tenant.createdAt | date: 'short' }}</td>
              </ng-container>

              <!-- Actions Column -->
              <ng-container matColumnDef="actions">
                <th mat-header-cell *matHeaderCellDef>{{ 'admin.actions' | translate }}</th>
                <td mat-cell *matCellDef="let tenant">
                  <button mat-icon-button (click)="editTenant(tenant)" [matTooltip]="'admin.edit' | translate">
                    <mat-icon>edit</mat-icon>
                  </button>
                  <button mat-icon-button (click)="deleteTenant(tenant.id)" [matTooltip]="'admin.delete' | translate">
                    <mat-icon>delete</mat-icon>
                  </button>
                </td>
              </ng-container>

              <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
              <tr mat-row *matRowDef="let row; columns: displayedColumns"></tr>
            </table>

            <mat-paginator
              [length]="(pagination$ | async)?.totalElements || 0"
              [pageSize]="(pagination$ | async)?.pageSize || 10"
              [pageIndex]="(pagination$ | async)?.currentPage || 0"
              [pageSizeOptions]="[5, 10, 25, 50]"
              (page)="onPageChange($event)"
            ></mat-paginator>
          </div>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .tenant-management-container {
      padding: 20px;
    }

    mat-card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;
    }

    .loading-container {
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 300px;
    }

    .table-container {
      width: 100%;
      overflow-x: auto;
    }

    table {
      width: 100%;
    }

    .status-active {
      background-color: #4caf50;
      color: white;
    }

    .status-inactive {
      background-color: #9e9e9e;
      color: white;
    }

    @media (max-width: 768px) {
      mat-card-header {
        flex-direction: column;
        align-items: flex-start;
        gap: 10px;
      }

      button[mat-raised-button] {
        width: 100%;
      }
    }
  `],
})
export class TenantManagementComponent implements OnInit, OnDestroy {
  tenants$: Observable<Tenant[]>;
  pagination$: Observable<any>;
  loading$: Observable<boolean>;
  displayedColumns: string[] = [
    'name',
    'contactEmail',
    'contactPhone',
    'maxSensors',
    'maxUsers',
    'enabled',
    'createdAt',
    'actions',
  ];
  private destroy$ = new Subject<void>();

  constructor(
    private store: Store,
    private dialog: MatDialog
  ) {
    this.tenants$ = this.store.select(selectTenants);
    this.pagination$ = this.store.select(selectTenantsPagination);
    this.loading$ = this.store.select(selectAdminLoading);
  }

  ngOnInit(): void {
    this.loadTenants();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadTenants(): void {
    this.pagination$.pipe(takeUntil(this.destroy$)).subscribe((pagination) => {
      this.store.dispatch(
        AdminActions.loadTenants({
          pagination: {
            page: pagination.currentPage,
            size: pagination.pageSize,
          },
        })
      );
    });
  }

  onPageChange(event: PageEvent): void {
    this.store.dispatch(
      AdminActions.loadTenants({
        pagination: {
          page: event.pageIndex,
          size: event.pageSize,
        },
      })
    );
  }

  openCreateDialog(): void {
    // TODO: Implement tenant creation dialog
    console.log('Open create tenant dialog');
  }

  editTenant(tenant: Tenant): void {
    // TODO: Implement tenant edit dialog
    console.log('Edit tenant:', tenant);
  }

  deleteTenant(id: string): void {
    if (confirm('Are you sure you want to delete this tenant?')) {
      this.store.dispatch(AdminActions.deleteTenant({ id }));
    }
  }
}
