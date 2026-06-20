import { Component, EventEmitter, Input, Output, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDividerModule } from '@angular/material/divider';
import { TranslateModule } from '@ngx-translate/core';
import { AuthService } from '../../core/services/auth.service';

interface MenuItem {
  icon: string;
  label: string;
  route: string;
  requiredRoles?: string[];
  children?: MenuItem[];
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatSidenavModule,
    MatListModule,
    MatIconModule,
    MatTooltipModule,
    MatDividerModule,
    TranslateModule
  ],
  template: `
    <div class="sidebar" [class.collapsed]="collapsed">
      <nav class="sidebar-nav">
        <!-- Main navigation -->
        <mat-nav-list>
          <ng-container *ngFor="let item of visibleMenuItems()">
            <a
              mat-list-item
              [routerLink]="item.route"
              routerLinkActive="active"
              [routerLinkActiveOptions]="{ exact: item.route === '/dashboard' }"
              [matTooltip]="collapsed ? (item.label | translate) : ''"
              matTooltipPosition="right"
              class="nav-item">
              <mat-icon matListItemIcon>{{ item.icon }}</mat-icon>
              <span matListItemTitle *ngIf="!collapsed">{{ item.label | translate }}</span>
            </a>
          </ng-container>
        </mat-nav-list>

        <mat-divider></mat-divider>

        <!-- Admin section -->
        <mat-nav-list *ngIf="isAdmin()">
          <div class="nav-section-title" *ngIf="!collapsed">
            {{ 'nav.administration' | translate }}
          </div>
          <ng-container *ngFor="let item of adminMenuItems()">
            <a
              mat-list-item
              [routerLink]="item.route"
              routerLinkActive="active"
              [matTooltip]="collapsed ? (item.label | translate) : ''"
              matTooltipPosition="right"
              class="nav-item">
              <mat-icon matListItemIcon>{{ item.icon }}</mat-icon>
              <span matListItemTitle *ngIf="!collapsed">{{ item.label | translate }}</span>
            </a>
          </ng-container>
        </mat-nav-list>

        <!-- Collapse toggle -->
        <div class="sidebar-footer">
          <button
            mat-list-item
            (click)="toggleCollapse()"
            [matTooltip]="collapsed ? ('common.expand' | translate) : ('common.collapse' | translate)"
            matTooltipPosition="right"
            class="collapse-button">
            <mat-icon matListItemIcon>
              {{ collapsed ? 'chevron_right' : 'chevron_left' }}
            </mat-icon>
            <span matListItemTitle *ngIf="!collapsed">{{ 'common.collapse' | translate }}</span>
          </button>
        </div>
      </nav>
    </div>
  `,
  styles: [`
    .sidebar {
      height: 100%;
      background: linear-gradient(180deg, var(--color-secondary-dark) 0%, var(--color-secondary) 100%);
      border-right: none;
      transition: width 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      width: 260px;
      overflow-x: hidden;
      box-shadow: var(--shadow-lg);
      position: relative;
    }

    .sidebar::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 4px;
      background: linear-gradient(90deg, var(--color-primary) 0%, var(--color-accent) 100%);
    }

    .sidebar.collapsed {
      width: 72px;
    }

    .sidebar-nav {
      display: flex;
      flex-direction: column;
      height: 100%;
      padding: var(--spacing-md) 0;
    }

    .nav-section-title {
      padding: var(--spacing-md) var(--spacing-lg) var(--spacing-sm);
      font-size: var(--font-size-xs);
      font-weight: 700;
      color: var(--color-primary);
      text-transform: uppercase;
      letter-spacing: 1px;
      opacity: 0.8;
    }

    .nav-item {
      margin: var(--spacing-xs) var(--spacing-md);
      border-radius: var(--radius-md);
      color: rgba(255, 255, 255, 0.85);
      transition: all var(--transition-fast);
      position: relative;
      overflow: hidden;
    }

    .nav-item::before {
      content: '';
      position: absolute;
      left: 0;
      top: 0;
      bottom: 0;
      width: 4px;
      background: var(--color-primary);
      transform: scaleY(0);
      transition: transform var(--transition-fast);
    }

    .nav-item:hover {
      background: rgba(95, 237, 212, 0.15);
      color: var(--color-primary);
      transform: translateX(4px);
    }

    .nav-item:hover::before {
      transform: scaleY(1);
    }

    .nav-item.active {
      background: rgba(95, 237, 212, 0.2);
      color: var(--color-primary);
      font-weight: 600;
    }

    .nav-item.active::before {
      transform: scaleY(1);
    }

    .nav-item mat-icon {
      color: inherit;
      transition: transform var(--transition-fast);
    }

    .nav-item:hover mat-icon {
      transform: scale(1.1);
    }

    .sidebar-footer {
      margin-top: auto;
      padding: var(--spacing-md);
      border-top: 1px solid rgba(255, 255, 255, 0.1);
    }

    .collapse-button {
      border-radius: var(--radius-md);
      color: rgba(255, 255, 255, 0.7);
      transition: all var(--transition-fast);
    }

    .collapse-button:hover {
      background: rgba(95, 237, 212, 0.15);
      color: var(--color-primary);
    }

    .collapse-button mat-icon {
      transition: transform var(--transition-base);
    }

    .sidebar.collapsed .collapse-button mat-icon {
      transform: rotate(180deg);
    }

    /* Responsive adjustments */
    @media (max-width: 768px) {
      .sidebar {
        width: 260px;
        position: fixed;
        z-index: 1000;
        left: 0;
        transform: translateX(0);
      }

      .sidebar.collapsed {
        transform: translateX(-100%);
        width: 260px;
      }
    }
  `]
})
export class SidebarComponent {
  @Input() collapsed = false;
  @Output() collapsedChange = new EventEmitter<boolean>();

  private authService = inject(AuthService);
  private router = inject(Router);

  isAuthenticated = this.authService.isAuthenticated;
  isAdmin = this.authService.isAdmin;
  isManager = this.authService.isManager;

  private mainMenuItems: MenuItem[] = [
    {
      icon: 'dashboard',
      label: 'nav.dashboard',
      route: '/dashboard'
    },
    {
      icon: 'sensors',
      label: 'nav.sensors',
      route: '/sensors'
    },
    {
      icon: 'analytics',
      label: 'nav.analytics',
      route: '/analytics'
    },
    {
      icon: 'notifications_active',
      label: 'nav.alerts',
      route: '/alerts'
    }
  ];

  private adminItems: MenuItem[] = [
    {
      icon: 'people',
      label: 'nav.users',
      route: '/admin/users',
      requiredRoles: ['ADMIN']
    },
    {
      icon: 'business',
      label: 'nav.tenants',
      route: '/admin/tenants',
      requiredRoles: ['ADMIN']
    },
    {
      icon: 'settings',
      label: 'nav.settings',
      route: '/admin/settings',
      requiredRoles: ['ADMIN', 'MANAGER']
    }
  ];

  visibleMenuItems = computed(() => {
    return this.mainMenuItems.filter(item => this.canAccessItem(item));
  });

  adminMenuItems = computed(() => {
    return this.adminItems.filter(item => this.canAccessItem(item));
  });

  private canAccessItem(item: MenuItem): boolean {
    if (!item.requiredRoles || item.requiredRoles.length === 0) {
      return true;
    }
    return this.authService.hasAnyRole(item.requiredRoles);
  }

  toggleCollapse(): void {
    this.collapsed = !this.collapsed;
    this.collapsedChange.emit(this.collapsed);
  }
}
