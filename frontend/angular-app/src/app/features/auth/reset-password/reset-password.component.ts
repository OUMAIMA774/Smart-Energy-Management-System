import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, AbstractControl, ValidationErrors } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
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
  selector: 'app-reset-password',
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
    <div class="reset-password-container">
      <mat-card class="reset-password-card">
        <mat-card-header>
          <div class="reset-password-header">
            <mat-icon class="logo-icon">vpn_key</mat-icon>
            <h1>{{ 'auth.resetPassword' | translate }}</h1>
            <p class="subtitle">{{ 'auth.resetPasswordSubtitle' | translate }}</p>
          </div>
        </mat-card-header>

        <mat-card-content>
          <!-- Token Error -->
          <div *ngIf="!token" class="error-message">
            <mat-icon>error</mat-icon>
            <div>
              <strong>{{ 'auth.invalidResetLink' | translate }}</strong>
              <p>{{ 'auth.invalidResetLinkDesc' | translate }}</p>
            </div>
          </div>

          <!-- Form -->
          <form *ngIf="token" [formGroup]="resetPasswordForm" (ngSubmit)="onSubmit()">
            <!-- New Password Field -->
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>{{ 'auth.newPassword' | translate }}</mat-label>
              <input
                matInput
                [type]="hidePassword ? 'password' : 'text'"
                formControlName="password"
                [placeholder]="'auth.newPasswordPlaceholder' | translate"
                autocomplete="new-password">
              <mat-icon matPrefix>lock</mat-icon>
              <button
                mat-icon-button
                matSuffix
                type="button"
                (click)="hidePassword = !hidePassword"
                [attr.aria-label]="'Hide password'">
                <mat-icon>{{ hidePassword ? 'visibility_off' : 'visibility' }}</mat-icon>
              </button>
              <mat-error *ngIf="resetPasswordForm.get('password')?.hasError('required')">
                {{ 'validation.passwordRequired' | translate }}
              </mat-error>
              <mat-error *ngIf="resetPasswordForm.get('password')?.hasError('minlength')">
                {{ 'validation.passwordMinLength' | translate }}
              </mat-error>
              <mat-hint>{{ 'validation.passwordHint' | translate }}</mat-hint>
            </mat-form-field>

            <!-- Confirm Password Field -->
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>{{ 'auth.confirmPassword' | translate }}</mat-label>
              <input
                matInput
                [type]="hideConfirmPassword ? 'password' : 'text'"
                formControlName="confirmPassword"
                [placeholder]="'auth.confirmPasswordPlaceholder' | translate"
                autocomplete="new-password">
              <mat-icon matPrefix>lock</mat-icon>
              <button
                mat-icon-button
                matSuffix
                type="button"
                (click)="hideConfirmPassword = !hideConfirmPassword"
                [attr.aria-label]="'Hide password'">
                <mat-icon>{{ hideConfirmPassword ? 'visibility_off' : 'visibility' }}</mat-icon>
              </button>
              <mat-error *ngIf="resetPasswordForm.get('confirmPassword')?.hasError('required')">
                {{ 'validation.confirmPasswordRequired' | translate }}
              </mat-error>
              <mat-error *ngIf="resetPasswordForm.hasError('passwordMismatch')">
                {{ 'validation.passwordMismatch' | translate }}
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
              [disabled]="resetPasswordForm.invalid || (loading$ | async)">
              <span *ngIf="!(loading$ | async)">{{ 'auth.resetPasswordButton' | translate }}</span>
              <span *ngIf="loading$ | async">{{ 'common.updating' | translate }}</span>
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
        [message]="'auth.resettingPassword' | translate">
      </app-loading-spinner>
    </div>
  `,
  styles: [`
    .reset-password-container {
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 100vh;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      padding: 20px;
    }

    .reset-password-card {
      width: 100%;
      max-width: 450px;
      box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
    }

    .reset-password-header {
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

    .reset-password-header h1 {
      margin: 0 0 8px 0;
      font-size: 28px;
      font-weight: 600;
      color: #333;
    }

    .subtitle {
      margin: 0;
      color: #666;
      font-size: 14px;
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

    .error-message {
      display: flex;
      gap: 12px;
      padding: 16px;
      background-color: #ffebee;
      border-radius: 4px;
      color: #c62828;
      margin-bottom: 16px;
    }

    .error-message mat-icon {
      font-size: 24px;
      width: 24px;
      height: 24px;
    }

    .error-message strong {
      display: block;
      margin-bottom: 4px;
      font-size: 16px;
    }

    .error-message p {
      margin: 0;
      font-size: 14px;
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
      .reset-password-container {
        padding: 12px;
      }

      mat-card-content {
        padding: 16px;
      }
    }
  `]
})
export class ResetPasswordComponent implements OnInit {
  private fb = inject(FormBuilder);
  private store = inject(Store);
  private route = inject(ActivatedRoute);

  resetPasswordForm!: FormGroup;
  hidePassword = true;
  hideConfirmPassword = true;
  token: string | null = null;

  loading$ = this.store.select(AuthSelectors.selectAuthLoading);
  error$ = this.store.select(AuthSelectors.selectAuthError);

  ngOnInit(): void {
    this.token = this.route.snapshot.queryParamMap.get('token');
    this.initForm();
    this.store.dispatch(AuthActions.clearError());
  }

  private initForm(): void {
    this.resetPasswordForm = this.fb.group({
      password: ['', [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', [Validators.required]]
    }, { validators: this.passwordMatchValidator });
  }

  private passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
    const password = control.get('password');
    const confirmPassword = control.get('confirmPassword');

    if (!password || !confirmPassword) {
      return null;
    }

    return password.value === confirmPassword.value ? null : { passwordMismatch: true };
  }

  onSubmit(): void {
    if (this.resetPasswordForm.valid && this.token) {
      const { password } = this.resetPasswordForm.value;
      this.store.dispatch(AuthActions.resetPassword({
        token: this.token,
        newPassword: password
      }));
    }
  }
}
