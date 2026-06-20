import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [
    CommonModule,
    MatToolbarModule,
    MatIconModule,
    MatButtonModule,
    TranslateModule
  ],
  template: `
    <footer class="footer">
      <div class="footer-container">
        <!-- Left section: Copyright -->
        <div class="footer-section">
          <span class="copyright">
            © {{ currentYear }} {{ 'app.name' | translate }}. {{ 'app.copyright' | translate }}
          </span>
        </div>

        <!-- Center section: Links -->
        <div class="footer-section footer-links">
          <a href="#" class="footer-link">{{ 'footer.about' | translate }}</a>
          <span class="separator">•</span>
          <a href="#" class="footer-link">{{ 'footer.privacy' | translate }}</a>
          <span class="separator">•</span>
          <a href="#" class="footer-link">{{ 'footer.terms' | translate }}</a>
          <span class="separator">•</span>
          <a href="#" class="footer-link">{{ 'footer.support' | translate }}</a>
        </div>

        <!-- Right section: Version and status -->
        <div class="footer-section footer-info">
          <span class="version">{{ 'app.version' | translate }}: {{ appVersion }}</span>
          <span class="separator">•</span>
          <span class="status" [class.online]="isOnline">
            <mat-icon class="status-icon">{{ isOnline ? 'cloud_done' : 'cloud_off' }}</mat-icon>
            {{ isOnline ? ('common.online' | translate) : ('common.offline' | translate) }}
          </span>
        </div>
      </div>
    </footer>
  `,
  styles: [`
    .footer {
      background-color: #f5f5f5;
      border-top: 1px solid #e0e0e0;
      padding: 16px 24px;
      margin-top: auto;
    }

    .footer-container {
      display: flex;
      align-items: center;
      justify-content: space-between;
      max-width: 1400px;
      margin: 0 auto;
      gap: 24px;
    }

    .footer-section {
      display: flex;
      align-items: center;
      gap: 12px;
      font-size: 13px;
      color: #666;
    }

    .copyright {
      font-weight: 500;
    }

    .footer-links {
      flex: 1;
      justify-content: center;
    }

    .footer-link {
      color: #666;
      text-decoration: none;
      transition: color 0.2s;
      font-weight: 500;
    }

    .footer-link:hover {
      color: var(--primary-color);
    }

    .separator {
      color: #ccc;
      user-select: none;
    }

    .footer-info {
      gap: 8px;
    }

    .version {
      font-weight: 500;
    }

    .status {
      display: flex;
      align-items: center;
      gap: 4px;
      font-weight: 500;
      color: #999;
    }

    .status.online {
      color: #4caf50;
    }

    .status-icon {
      font-size: 16px;
      width: 16px;
      height: 16px;
    }

    /* Responsive design */
    @media (max-width: 1024px) {
      .footer-container {
        flex-direction: column;
        gap: 12px;
      }

      .footer-section {
        width: 100%;
        justify-content: center;
      }

      .footer-links {
        flex: none;
      }
    }

    @media (max-width: 768px) {
      .footer {
        padding: 12px 16px;
      }

      .footer-section {
        font-size: 12px;
      }

      .footer-links {
        flex-wrap: wrap;
        gap: 8px;
      }

      .separator {
        display: none;
      }
    }

    @media (max-width: 480px) {
      .footer-links .footer-link:nth-child(n+3) {
        display: none;
      }

      .version {
        display: none;
      }
    }
  `]
})
export class FooterComponent {
  currentYear = new Date().getFullYear();
  appVersion = '1.0.0';
  isOnline = true;

  constructor() {
    // Monitor online/offline status
    if (typeof window !== 'undefined') {
      window.addEventListener('online', () => this.isOnline = true);
      window.addEventListener('offline', () => this.isOnline = false);
      this.isOnline = navigator.onLine;
    }
  }
}
