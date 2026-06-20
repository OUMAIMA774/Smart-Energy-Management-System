import { Component, EventEmitter, Output, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { MatBadgeModule } from '@angular/material/badge';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDividerModule } from '@angular/material/divider';
import { TranslateModule } from '@ngx-translate/core';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [
    CommonModule,
    MatToolbarModule,
    MatIconModule,
    MatButtonModule,
    MatMenuModule,
    MatBadgeModule,
    MatTooltipModule,
    MatDividerModule,
    TranslateModule
  ],
  template: `
    <mat-toolbar class="header">
      <div class="header-container">
        <!-- Menu toggle button for mobile -->
        <button
          mat-icon-button
          class="menu-toggle"
          (click)="toggleSidebar.emit()"
          [matTooltip]="'common.menu' | translate">
          <mat-icon>menu</mat-icon>
        </button>

        <!-- Logo and app name -->
        <div class="logo-section" (click)="navigateHome()">
          <mat-icon class="logo-icon">bolt</mat-icon>
          <span class="app-name">Smart Energy</span>
        </div>

        <div class="spacer"></div>

        <!-- Right side actions -->
        <div class="header-actions">
          <!-- Notifications -->
          <button
            mat-icon-button
            class="action-btn"
            [matTooltip]="'common.notifications' | translate"
            [matBadge]="notificationCount()"
            [matBadgeHidden]="notificationCount() === 0"
            matBadgeColor="warn"
            matBadgeSize="small">
            <mat-icon>notifications</mat-icon>
          </button>

          <!-- Language selector -->
          <button
            mat-icon-button
            class="action-btn"
            [matMenuTriggerFor]="languageMenu"
            [matTooltip]="'common.language' | translate">
            <mat-icon>language</mat-icon>
          </button>

          <!-- User info -->
          <button
            mat-button
            [matMenuTriggerFor]="userMenu"
            class="user-menu-button">
            <div class="user-avatar">
              <mat-icon>account_circle</mat-icon>
            </div>
            <span class="user-name">{{ userDisplayName() }}</span>
            <mat-icon class="dropdown-icon">arrow_drop_down</mat-icon>
          </button>

          <!-- Logout button -->
          <button
            mat-raised-button
            class="logout-btn"
            (click)="logout()"
            [matTooltip]="'auth.logout' | translate">
            <mat-icon>logout</mat-icon>
            <span class="logout-text">Déconnexion</span>
          </button>
        </div>
      </div>
    </mat-toolbar>

    <!-- Language menu -->
    <mat-menu #languageMenu="matMenu">
      <button mat-menu-item (click)="changeLanguage('fr')">
        <mat-icon>{{ currentLanguage() === 'fr' ? 'check' : '' }}</mat-icon>
        <span>Français</span>
      </button>
      <button mat-menu-item (click)="changeLanguage('en')">
        <mat-icon>{{ currentLanguage() === 'en' ? 'check' : '' }}</mat-icon>
        <span>English</span>
      </button>
    </mat-menu>

    <!-- User menu -->
    <mat-menu #userMenu="matMenu">
      <div class="user-menu-header">
        <div class="user-avatar">
          <mat-icon>account_circle</mat-icon>
        </div>
        <div class="user-info">
          <div class="user-name-full">{{ userFullName() }}</div>
          <div class="user-email">{{ userEmail() }}</div>
          <div class="user-role">{{ userRole() }}</div>
        </div>
      </div>
      <mat-divider></mat-divider>
      <button mat-menu-item (click)="navigateToProfile()">
        <mat-icon>person</mat-icon>
        <span>{{ 'nav.profile' | translate }}</span>
      </button>
      <button mat-menu-item (click)="navigateToSettings()">
        <mat-icon>settings</mat-icon>
        <span>{{ 'nav.settings' | translate }}</span>
      </button>
      <mat-divider></mat-divider>
      <button mat-menu-item (click)="logout()" class="logout-button">
        <mat-icon>logout</mat-icon>
        <span>{{ 'auth.logout' | translate }}</span>
      </button>
    </mat-menu>
  `,
  styles: [`
    .header {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      z-index: 1000;
      background: linear-gradient(135deg, var(--color-secondary-dark) 0%, var(--color-secondary) 100%) !important;
      box-shadow: var(--shadow-md);
    }

    .header-container {
      display: flex;
      align-items: center;
      width: 100%;
      max-width: 100%;
      margin: 0 auto;
      padding: 0 var(--spacing-lg);
      height: 64px;
    }

    .menu-toggle {
      margin-right: var(--spacing-sm);
      color: white;
    }

    .logo-section {
      display: flex;
      align-items: center;
      gap: var(--spacing-md);
      cursor: pointer;
      user-select: none;
      padding: var(--spacing-sm) var(--spacing-md);
      border-radius: var(--radius-md);
      transition: all var(--transition-fast);
    }

    .logo-section:hover {
      background: rgba(95, 237, 212, 0.2);
      transform: translateY(-1px);
    }

    .logo-icon {
      font-size: 32px;
      width: 32px;
      height: 32px;
      color: var(--color-primary);
    }

    .app-name {
      font-size: 22px;
      font-weight: 700;
      letter-spacing: 0.5px;
      color: white;
      white-space: nowrap;
    }

    .spacer {
      flex: 1;
    }

    .header-actions {
      display: flex;
      align-items: center;
      gap: var(--spacing-md);
    }

    .action-btn {
      color: rgba(255, 255, 255, 0.9);
      transition: all var(--transition-fast);
    }

    .action-btn:hover {
      background: rgba(95, 237, 212, 0.2);
      color: var(--color-primary);
    }

    .user-menu-button {
      display: flex;
      align-items: center;
      gap: var(--spacing-sm);
      padding: var(--spacing-sm) var(--spacing-md);
      color: white;
      background: rgba(255, 255, 255, 0.1);
      border-radius: var(--radius-md);
      transition: all var(--transition-fast);
    }

    .user-menu-button:hover {
      background: rgba(95, 237, 212, 0.2);
    }

    .user-avatar mat-icon {
      font-size: 28px;
      width: 28px;
      height: 28px;
    }

    .user-name {
      font-size: 14px;
      font-weight: 600;
      max-width: 150px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .dropdown-icon {
      font-size: 20px;
      width: 20px;
      height: 20px;
    }

    .logout-btn {
      display: flex;
      align-items: center;
      gap: var(--spacing-sm);
      background: var(--color-primary) !important;
      color: var(--color-secondary-dark) !important;
      font-weight: 600;
      padding: 0 var(--spacing-lg);
      border-radius: var(--radius-md);
      transition: all var(--transition-fast);
      box-shadow: var(--shadow-sm);
    }

    .logout-btn:hover {
      background: var(--color-primary-dark) !important;
      box-shadow: var(--shadow-md);
      transform: translateY(-2px);
    }

    .logout-btn mat-icon {
      font-size: 20px;
      width: 20px;
      height: 20px;
    }

    .logout-text {
      font-size: 14px;
    }

    @media (max-width: 960px) {
      .logout-text {
        display: none;
      }
    }

    @media (max-width: 768px) {
      .user-name {
        display: none;
      }

      .user-menu-button {
        padding: 4px;
      }

      .header-container {
        padding: 0 var(--spacing-md);
      }
    }

    .user-menu-header {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 16px;
      background-color: #f5f5f5;
    }

    .user-avatar mat-icon {
      font-size: 48px;
      width: 48px;
      height: 48px;
      color: var(--primary-color);
    }

    .user-info {
      flex: 1;
    }

    .user-name-full {
      font-size: 16px;
      font-weight: 600;
      color: #333;
      margin-bottom: 4px;
    }

    .user-email {
      font-size: 13px;
      color: #666;
      margin-bottom: 4px;
    }

    .user-role {
      font-size: 12px;
      color: #999;
      text-transform: uppercase;
      font-weight: 500;
    }

    .logout-button {
      color: var(--error-color);
    }

    /* Responsive design */
    @media (max-width: 768px) {
      .app-name {
        display: none;
      }

      .user-name {
        display: none;
      }

      .user-menu-button {
        padding: 4px;
      }
    }

    @media (max-width: 480px) {
      .action-btn {
        display: none;
      }

      .logout-btn {
        padding: 0 var(--spacing-md);
      }

      .logout-btn .logout-text {
        display: none;
      }
    }
  `]
})
export class HeaderComponent {
  @Output() toggleSidebar = new EventEmitter<void>();

  private authService = inject(AuthService);
  private router = inject(Router);

  currentUser = this.authService.currentUserSignal;
  
  userDisplayName = computed(() => {
    const user = this.currentUser();
    return user ? user.firstName : '';
  });

  userFullName = computed(() => {
    const user = this.currentUser();
    return user ? `${user.firstName} ${user.lastName}` : '';
  });

  userEmail = computed(() => {
    const user = this.currentUser();
    return user?.email || '';
  });

  userRole = computed(() => {
    const user = this.currentUser();
    return user?.roles?.[0] || 'VIEWER';
  });

  notificationCount = computed(() => 0); // TODO: Connect to notification service
  currentLanguage = computed(() => 'fr'); // TODO: Connect to translate service

  navigateHome(): void {
    this.router.navigate(['/dashboard']);
  }

  navigateToProfile(): void {
    this.router.navigate(['/profile']);
  }

  navigateToSettings(): void {
    this.router.navigate(['/settings']);
  }

  changeLanguage(lang: string): void {
    // TODO: Implement language change via TranslateService
    console.log('Change language to:', lang);
  }

  logout(): void {
    this.authService.logout().subscribe({
      next: () => {
        this.router.navigate(['/auth/login']);
      },
      error: (error) => {
        console.error('Logout error:', error);
        // Force navigation even on error
        this.router.navigate(['/auth/login']);
      }
    });
  }
}
