import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { Store } from '@ngrx/store';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { TranslateModule } from '@ngx-translate/core';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import * as AuthActions from '../store/auth.actions';
import * as AuthSelectors from '../store/auth.selectors';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    TranslateModule,
    LoadingSpinnerComponent
  ],
  template: `
    <div class="forgot-password-container">
      <mat-card class="forgot-password-card">
        <mat-card-header>
          <div class="forgot-password-header">
            <mat-icon class="logo-icon">lock_reset</mat-icon>
            <h1>{{ 'auth.forgotPassword' | translate }}</h1>
            <p class="subtitle">{{ 'auth.forgotPasswordSubtitle' | translate }}</p>
          </div>
        </mat-card-header>

        <mat-card-content>
          <!-- Success Message -->
          <div *ngIf="success$ | async" class="success-message">
            <mat-icon>check_circle</mat-icon>
            <div>
              <strong>{{ 'auth.resetEmailSent' | translate }}</strong>
              <p>{{ 'auth.checkEmailInstructions' | translate }}</p>
            </div>
          </div>

          <!-- Form -->
          <form *ngIf="!(success$ | async)" [formGroup]="forgotPasswordForm" (ngSubmit)="onSubmit()">
            <!-- Email Field -->
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>{{ 'auth.email' | translate }}</mat-label>
              <input
                matInput
                type="email"
                formControlName="email"
                [placeholder]="'auth.emailPlaceholder' | translate"
                autocomplete="email">
              
              <mat-error *ngIf="forgotPasswordForm.get('email')?.hasError('required')">
                {{ 'validation.emailRequired' | translate }}
              </mat-error>
              <mat-error *ngIf="forgotPasswordForm.get('email')?.hasError('email')">
                {{ 'validation.emailInvalid' | translate }}
              </mat-error>
            </mat-form-field>

            <!-- Error Message -->
            <div *ngIf="error$ | async as error" class="error-message">
              <mat-icon>error</mat-icon>
              <span>{{ error }}</span>
            </div>

            <!-- Submit Button -->
            <button
              mat-raised-button
              color="primary"
              type="submit"
              class="submit-button"
              [disabled]="forgotPasswordForm.invalid || (loading$ | async)">
              <span *ngIf="!(loading$ | async)">{{ 'auth.sendResetLink' | translate }}</span>
              <span *ngIf="loading$ | async">{{ 'common.sending' | translate }}</span>
            </button>
          </form>

          <!-- Back to Login Link -->
          <div class="login-link">
            <a routerLink="/auth/login">
              <mat-icon>arrow_back</mat-icon>
              <span>{{ 'auth.backToLogin' | translate }}</span>
            </a>
          </div>
        </mat-card-content>
      </mat-card>

      <!-- Loading Overlay -->
      <app-loading-spinner
        *ngIf="loading$ | async"
        [overlay]="true"
        [message]="'auth.sendingResetLink' | translate">
      </app-loading-spinner>
    </div>
  `,
  styles: [`
    .forgot-password-container {
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 100vh;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      padding: 20px;
    }

    .forgot-password-card {
      width: 100%;
      max-width: 450px;
      box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
    }

    .forgot-password-header {
      text-align: center;
      padding: 24px 0;
    }

    .logo-icon {
      font-size: 48px;
      width: 48px;
      height: 48px;
      color: var(--primary-color);
      margin-bottom: 16px;
    }

    .forgot-password-header h1 {
      margin: 0 0 8px 0;
      font-size: 28px;
      font-weight: 600;
      color: #333;
    }

    .subtitle {
      margin: 0;
      color: #666;
      font-size: 14px;
      max-width: 350px;
      margin: 0 auto;
    }

    mat-card-content {
      padding: 24px;
    }

    form {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .full-width {
      width: 100%;
    }

    .success-message {
      display: flex;
      gap: 12px;
      padding: 16px;
      background-color: #e8f5e9;
      border-radius: 4px;
      color: #2e7d32;
      margin-bottom: 24px;
    }

    .success-message mat-icon {
      font-size: 24px;
      width: 24px;
      height: 24px;
    }

    .success-message strong {
      display: block;
      margin-bottom: 4px;
      font-size: 16px;
    }

    .success-message p {
      margin: 0;
      font-size: 14px;
      color: #1b5e20;
    }

    .error-message {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 12px;
      background-color: #ffebee;
      border-radius: 4px;
      color: #c62828;
      font-size: 14px;
    }

    .error-message mat-icon {
      font-size: 20px;
      width: 20px;
      height: 20px;
    }

    .submit-button {
      width: 100%;
      height: 48px;
      font-size: 16px;
      font-weight: 600;
      margin-top: 8px;
    }

    .login-link {
      text-align: center;
      margin-top: 24px;
      padding-top: 24px;
      border-top: 1px solid #e0e0e0;
    }

    .login-link a {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      color: var(--primary-color);
      text-decoration: none;
      font-weight: 600;
      font-size: 14px;
    }

    .login-link a:hover {
      text-decoration: underline;
    }

    .login-link mat-icon {
      font-size: 20px;
      width: 20px;
      height: 20px;
    }

    /* Responsive */
    @media (max-width: 600px) {
      .forgot-password-container {
        padding: 12px;
      }

      mat-card-content {
        padding: 16px;
      }
    }
  `]
})
export class ForgotPasswordComponent implements OnInit {
  private fb = inject(FormBuilder);
  private store = inject(Store);

  forgotPasswordForm!: FormGroup;

  loading$ = this.store.select(AuthSelectors.selectAuthLoading);
  error$ = this.store.select(AuthSelectors.selectAuthError);
  success$ = this.store.select(AuthSelectors.selectForgotPasswordSuccess);

  ngOnInit(): void {
    this.initForm();
    this.store.dispatch(AuthActions.clearError());
  }

  private initForm(): void {
    this.forgotPasswordForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]]
    });
  }

  onSubmit(): void {
    if (this.forgotPasswordForm.valid) {
      const { email } = this.forgotPasswordForm.value;
      this.store.dispatch(AuthActions.forgotPassword({ email }));
    }
  }
}
