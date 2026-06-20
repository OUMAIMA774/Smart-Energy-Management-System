import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, AbstractControl, ValidationErrors } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { Store } from '@ngrx/store';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { TranslateModule } from '@ngx-translate/core';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import * as AuthActions from '../store/auth.actions';
import * as AuthSelectors from '../store/auth.selectors';

@Component({
  selector: 'app-register',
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
    MatSelectModule,
    TranslateModule,
    LoadingSpinnerComponent
  ],
  template: `
    <div class="register-container">
      <mat-card class="register-card">
        <mat-card-header>
          <div class="register-header">
            <mat-icon class="logo-icon">bolt</mat-icon>
            <h1>{{ 'auth.createAccount' | translate }}</h1>
            <p class="subtitle">{{ 'auth.registerSubtitle' | translate }}</p>
          </div>
        </mat-card-header>

        <mat-card-content>
          <form [formGroup]="registerForm" (ngSubmit)="onSubmit()">
            <!-- First Name & Last Name -->
            <div class="name-row">
              <mat-form-field appearance="outline" class="half-width">
                <mat-label>{{ 'auth.firstName' | translate }}</mat-label>
                <input
                  matInput
                  formControlName="firstName"
                  [placeholder]="'auth.firstNamePlaceholder' | translate"
                  autocomplete="given-name">
                <mat-error *ngIf="registerForm.get('firstName')?.hasError('required')">
                  {{ 'validation.firstNameRequired' | translate }}
                </mat-error>
              </mat-form-field>

              <mat-form-field appearance="outline" class="half-width">
                <mat-label>{{ 'auth.lastName' | translate }}</mat-label>
                <input
                  matInput
                  formControlName="lastName"
                  [placeholder]="'auth.lastNamePlaceholder' | translate"
                  autocomplete="family-name">
                <mat-error *ngIf="registerForm.get('lastName')?.hasError('required')">
                  {{ 'validation.lastNameRequired' | translate }}
                </mat-error>
              </mat-form-field>
            </div>

            <!-- Email Field -->
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>{{ 'auth.email' | translate }}</mat-label>
              <input
                matInput
                type="email"
                formControlName="email"
                [placeholder]="'auth.emailPlaceholder' | translate"
                autocomplete="email">
              <mat-error *ngIf="registerForm.get('email')?.hasError('required')">
                {{ 'validation.emailRequired' | translate }}
              </mat-error>
              <mat-error *ngIf="registerForm.get('email')?.hasError('email')">
                {{ 'validation.emailInvalid' | translate }}
              </mat-error>
            </mat-form-field>

            <!-- Username Field -->
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>{{ 'auth.username' | translate }}</mat-label>
              <input
                matInput
                type="text"
                formControlName="username"
                [placeholder]="'auth.usernamePlaceholder' | translate"
                autocomplete="username">
              <mat-error *ngIf="registerForm.get('username')?.hasError('required')">
                {{ 'validation.usernameRequired' | translate }}
              </mat-error>
              <mat-error *ngIf="registerForm.get('username')?.hasError('minlength')">
                {{ 'validation.usernameMinLength' | translate }}
              </mat-error>
            </mat-form-field>

            <!-- Tenant ID (hidden, using default) -->
            <input type="hidden" formControlName="tenantId">
            <input type="hidden" formControlName="role">

            <!-- Password Field -->
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>{{ 'auth.password' | translate }}</mat-label>
              <input
                matInput
                [type]="hidePassword ? 'password' : 'text'"
                formControlName="password"
                [placeholder]="'auth.passwordPlaceholder' | translate"
                autocomplete="new-password">
              <button
                mat-icon-button
                matSuffix
                type="button"
                (click)="hidePassword = !hidePassword"
                [attr.aria-label]="'Hide password'">
                <mat-icon>{{ hidePassword ? 'visibility_off' : 'visibility' }}</mat-icon>
              </button>
              <mat-error *ngIf="registerForm.get('password')?.hasError('required')">
                {{ 'validation.passwordRequired' | translate }}
              </mat-error>
              <mat-error *ngIf="registerForm.get('password')?.hasError('minlength')">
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
              <button
                mat-icon-button
                matSuffix
                type="button"
                (click)="hideConfirmPassword = !hideConfirmPassword"
                [attr.aria-label]="'Hide password'">
                <mat-icon>{{ hideConfirmPassword ? 'visibility_off' : 'visibility' }}</mat-icon>
              </button>
              <mat-error *ngIf="registerForm.get('confirmPassword')?.hasError('required')">
                {{ 'validation.confirmPasswordRequired' | translate }}
              </mat-error>
              <mat-error *ngIf="registerForm.hasError('passwordMismatch')">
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
              [disabled]="registerForm.invalid || (loading$ | async)">
              <span *ngIf="!(loading$ | async)">{{ 'auth.register' | translate }}</span>
              <span *ngIf="loading$ | async">{{ 'common.loading' | translate }}</span>
            </button>
          </form>

          <!-- Login Link -->
          <div class="login-link">
            <span>{{ 'auth.hasAccount' | translate }}</span>
            <a routerLink="/auth/login">{{ 'auth.login' | translate }}</a>
          </div>
        </mat-card-content>
      </mat-card>

      <!-- Loading Overlay -->
      <app-loading-spinner
        *ngIf="loading$ | async"
        [overlay]="true"
        [message]="'auth.registering' | translate">
      </app-loading-spinner>
    </div>
  `,
  styles: [`
    .register-container {
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 100vh;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      padding: 20px;
    }

    .register-card {
      width: 100%;
      max-width: 550px;
      box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
    }

    .register-header {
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

    .register-header h1 {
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

    .name-row {
      display: flex;
      gap: 16px;
    }

    .full-width {
      width: 100%;
    }

    .half-width {
      flex: 1;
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
      font-size: 14px;
      color: #666;
    }

    .login-link a {
      color: var(--primary-color);
      text-decoration: none;
      font-weight: 600;
      margin-left: 4px;
    }

    .login-link a:hover {
      text-decoration: underline;
    }

    /* Responsive */
    @media (max-width: 600px) {
      .name-row {
        flex-direction: column;
        gap: 16px;
      }

      .register-container {
        padding: 12px;
      }

      mat-card-content {
        padding: 16px;
      }
    }
  `]
})
export class RegisterComponent implements OnInit {
  private fb = inject(FormBuilder);
  private store = inject(Store);
  private router = inject(Router);

  registerForm!: FormGroup;
  hidePassword = true;
  hideConfirmPassword = true;

  loading$ = this.store.select(AuthSelectors.selectAuthLoading);
  error$ = this.store.select(AuthSelectors.selectAuthError);
  isAuthenticated$ = this.store.select(AuthSelectors.selectIsAuthenticated);

  ngOnInit(): void {
    this.initForm();
    this.checkAuthentication();
  }

  private initForm(): void {
    this.registerForm = this.fb.group({
      firstName: ['', [Validators.required, Validators.minLength(2)]],
      lastName: ['', [Validators.required, Validators.minLength(2)]],
      username: ['', [Validators.required, Validators.minLength(3)]],
      email: ['', [Validators.required, Validators.email]],
      tenantId: ['1d3c8182-95d1-4e43-ba91-4135ba2b9366', [Validators.required]],
      role: ['VIEWER', [Validators.required]],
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

  private checkAuthentication(): void {
    this.isAuthenticated$.subscribe(isAuthenticated => {
      if (isAuthenticated) {
        this.router.navigate(['/dashboard']);
      }
    });
  }

  onSubmit(): void {
    if (this.registerForm.valid) {
      const { firstName, lastName, username, email, tenantId, role, password } = this.registerForm.value;
      this.store.dispatch(AuthActions.register({
        registration: {
          firstName,
          lastName,
          username,
          email,
          tenantId,
          role,
          password
        }
      }));
    }
  }
}
