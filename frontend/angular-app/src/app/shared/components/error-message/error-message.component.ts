import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-error-message',
  standalone: true,
  imports: [CommonModule, MatIconModule],
  template: `
    <div class="error-message-container" [class]="'error-' + type">
      <mat-icon class="error-icon">{{ getIcon() }}</mat-icon>
      <div class="error-content">
        <h3 *ngIf="title" class="error-title">{{ title }}</h3>
        <p class="error-text">{{ message }}</p>
        <button *ngIf="retryable" class="retry-button" (click)="onRetry()">
          <mat-icon>refresh</mat-icon>
          {{ retryText || 'Réessayer' }}
        </button>
      </div>
    </div>
  `,
  styles: [`
    .error-message-container {
      display: flex;
      align-items: flex-start;
      gap: 16px;
      padding: 16px;
      border-radius: 8px;
      border-left: 4px solid;
      background-color: #fff;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
    }

    .error-error {
      border-left-color: var(--error-color, #f44336);
      background-color: #ffebee;
    }

    .error-warning {
      border-left-color: var(--warning-color, #ff9800);
      background-color: #fff3e0;
    }

    .error-info {
      border-left-color: var(--info-color, #2196f3);
      background-color: #e3f2fd;
    }

    .error-icon {
      flex-shrink: 0;
      font-size: 28px;
      width: 28px;
      height: 28px;
    }

    .error-error .error-icon {
      color: var(--error-color, #f44336);
    }

    .error-warning .error-icon {
      color: var(--warning-color, #ff9800);
    }

    .error-info .error-icon {
      color: var(--info-color, #2196f3);
    }

    .error-content {
      flex: 1;
    }

    .error-title {
      margin: 0 0 8px 0;
      font-size: 16px;
      font-weight: 600;
      color: #333;
    }

    .error-text {
      margin: 0;
      font-size: 14px;
      color: #666;
      line-height: 1.5;
    }

    .retry-button {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      margin-top: 12px;
      padding: 8px 16px;
      border: none;
      border-radius: 4px;
      background-color: var(--primary-color);
      color: white;
      font-size: 14px;
      font-weight: 500;
      cursor: pointer;
      transition: background-color 0.3s;
    }

    .retry-button:hover {
      background-color: var(--primary-dark-color);
    }

    .retry-button mat-icon {
      font-size: 18px;
      width: 18px;
      height: 18px;
    }
  `]
})
export class ErrorMessageComponent {
  @Input() type: 'error' | 'warning' | 'info' = 'error';
  @Input() title?: string;
  @Input() message: string = 'Une erreur est survenue';
  @Input() retryable: boolean = false;
  @Input() retryText?: string;
  @Input() onRetryCallback?: () => void;

  getIcon(): string {
    switch (this.type) {
      case 'error':
        return 'error';
      case 'warning':
        return 'warning';
      case 'info':
        return 'info';
      default:
        return 'error';
    }
  }

  onRetry(): void {
    if (this.onRetryCallback) {
      this.onRetryCallback();
    }
  }
}
