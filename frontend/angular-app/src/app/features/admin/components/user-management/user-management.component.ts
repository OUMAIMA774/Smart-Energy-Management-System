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
import { MatSelectModule } from '@angular/material/select';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Store } from '@ngrx/store';
import { Observable, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { TranslateModule } from '@ngx-translate/core';
import * as AdminActions from '../../store/admin.actions';
import { User, CreateUserRequest, UpdateUserRequest } from '../../store/admin.actions';
import {
  selectUsers,
  selectUsersPagination,
  selectAdminLoading,
} from '../../store/admin.selectors';

@Component({
  selector: 'app-user-management',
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
    MatSelectModule,
    MatCheckboxModule,
    MatCardModule,
    MatProgressSpinnerModule,
    MatTooltipModule,
    TranslateModule,
  ],
  template: `
    <div class="user-management-container">
      <mat-card>
        <mat-card-header>
          <mat-card-title>{{ 'admin.userManagement' | translate }}</mat-card-title>
          <button mat-raised-button color="primary" (click)="openCreateDialog()">
            <mat-icon>add</mat-icon>
            {{ 'admin.createUser' | translate }}
          </button>
        </mat-card-header>

        <mat-card-content>
          <div *ngIf="loading$ | async" class="loading-container">
            <mat-spinner></mat-spinner>
          </div>

          <div *ngIf="!(loading$ | async)" class="table-container">
            <table mat-table [dataSource]="(users$ | async) || []">
              <!-- Username Column -->
              <ng-container matColumnDef="username">
                <th mat-header-cell *matHeaderCellDef>{{ 'admin.username' | translate }}</th>
                <td mat-cell *matCellDef="let user">{{ user.username }}</td>
              </ng-container>

              <!-- Email Column -->
              <ng-container matColumnDef="email">
                <th mat-header-cell *matHeaderCellDef>{{ 'admin.email' | translate }}</th>
                <td mat-cell *matCellDef="let user">{{ user.email }}</td>
              </ng-container>

              <!-- Name Column -->
              <ng-container matColumnDef="name">
                <th mat-header-cell *matHeaderCellDef>{{ 'admin.name' | translate }}</th>
                <td mat-cell *matCellDef="let user">{{ user.firstName }} {{ user.lastName }}</td>
              </ng-container>

              <!-- Roles Column -->
              <ng-container matColumnDef="roles">
                <th mat-header-cell *matHeaderCellDef>{{ 'admin.roles' | translate }}</th>
                <td mat-cell *matCellDef="let user">
                  <mat-chip-set>
                    <mat-chip *ngFor="let role of user.roles" [class]="getRoleClass(role.name)">
                      {{ role.name }}
                    </mat-chip>
                  </mat-chip-set>
                </td>
              </ng-container>

              <!-- Tenant Column -->
              <ng-container matColumnDef="tenant">
                <th mat-header-cell *matHeaderCellDef>{{ 'admin.tenant' | translate }}</th>
                <td mat-cell *matCellDef="let user">{{ user.tenantName || user.tenantId }}</td>
              </ng-container>

              <!-- Status Column -->
              <ng-container matColumnDef="enabled">
                <th mat-header-cell *matHeaderCellDef>{{ 'admin.status' | translate }}</th>
                <td mat-cell *matCellDef="let user">
                  <mat-chip [class]="user.enabled ? 'status-active' : 'status-inactive'">
                    {{ (user.enabled ? 'admin.active' : 'admin.inactive') | translate }}
                  </mat-chip>
                </td>
              </ng-container>

              <!-- Actions Column -->
              <ng-container matColumnDef="actions">
                <th mat-header-cell *matHeaderCellDef>{{ 'admin.actions' | translate }}</th>
                <td mat-cell *matCellDef="let user">
                  <button mat-icon-button (click)="editUser(user)" [matTooltip]="'admin.edit' | translate">
                    <mat-icon>edit</mat-icon>
                  </button>
                  <button mat-icon-button (click)="deleteUser(user.id)" [matTooltip]="'admin.delete' | translate">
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
    .user-management-container {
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

    .role-admin {
      background-color: #f44336;
      color: white;
    }

    .role-manager {
      background-color: #ff9800;
      color: white;
    }

    .role-analyst {
      background-color: #2196f3;
      color: white;
    }

    .role-viewer {
      background-color: #4caf50;
      color: white;
    }

    .status-active {
      background-color: #4caf50;
      color: white;
    }

    .status-inactive {
      background-color: #9e9e9e;
      color: white;
    }

    mat-chip-set {
      display: flex;
      gap: 4px;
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
export class UserManagementComponent implements OnInit, OnDestroy {
  users$: Observable<User[]>;
  pagination$: Observable<any>;
  loading$: Observable<boolean>;
  displayedColumns: string[] = ['username', 'email', 'name', 'roles', 'tenant', 'enabled', 'actions'];
  private destroy$ = new Subject<void>();

  constructor(
    private store: Store,
    private dialog: MatDialog
  ) {
    this.users$ = this.store.select(selectUsers);
    this.pagination$ = this.store.select(selectUsersPagination);
    this.loading$ = this.store.select(selectAdminLoading);
  }

  ngOnInit(): void {
    this.loadUsers();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadUsers(): void {
    this.pagination$.pipe(takeUntil(this.destroy$)).subscribe((pagination) => {
      this.store.dispatch(
        AdminActions.loadUsers({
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
      AdminActions.loadUsers({
        pagination: {
          page: event.pageIndex,
          size: event.pageSize,
        },
      })
    );
  }

  openCreateDialog(): void {
    // TODO: Implement user creation dialog
    console.log('Open create user dialog');
  }

  editUser(user: User): void {
    // TODO: Implement user edit dialog
    console.log('Edit user:', user);
  }

  deleteUser(id: string): void {
    if (confirm('Are you sure you want to delete this user?')) {
      this.store.dispatch(AdminActions.deleteUser({ id }));
    }
  }

  getRoleClass(roleName: string): string {
    return `role-${roleName.toLowerCase()}`;
  }
}
