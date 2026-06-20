import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { map, catchError, exhaustMap, tap } from 'rxjs/operators';
import { AuthService } from '../../../core/services/auth.service';
import { NotificationService } from '../../../core/services/notification.service';
import * as AuthActions from './auth.actions';

@Injectable()
export class AuthEffects {
  private actions$ = inject(Actions);
  private authService = inject(AuthService);
  private router = inject(Router);
  private notificationService = inject(NotificationService);

  login$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AuthActions.login),
      exhaustMap(({ credentials }) =>
        this.authService.login(credentials).pipe(
          map((response) => {
            console.log('🔍 LOGIN RESPONSE:', response);
            
            // Construct User object from LoginResponse
            const user = {
              id: response.userId,
              email: response.email,
              username: response.username,
              firstName: '', // Not provided in LoginResponse
              lastName: '',  // Not provided in LoginResponse
              roles: [response.role as any],
              tenantId: response.tenantId,
              tenantName: response.tenantName,
              enabled: true,
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString()
            };
            
            console.log('👤 CONSTRUCTED USER:', user);
            console.log('🔑 TOKENS:', { accessToken: response.accessToken, refreshToken: response.refreshToken });
            
            return AuthActions.loginSuccess({
              user,
              accessToken: response.accessToken,
              refreshToken: response.refreshToken
            });
          }),
          catchError((error) =>
            of(AuthActions.loginFailure({ error: error.message || 'Login failed' }))
          )
        )
      )
    )
  );

  loginSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AuthActions.loginSuccess),
        tap(({ user, accessToken, refreshToken }) => {
          console.log('✅ LOGIN SUCCESS EFFECT CALLED');
          console.log('📦 Received:', { user, accessToken, refreshToken });
          
          // Save tokens and user to storage
          this.authService.saveLoginData(accessToken, refreshToken, user);
          
          console.log('💾 After saveLoginData:', {
            localToken: localStorage.getItem('access_token'),
            localRefresh: localStorage.getItem('refresh_token'),
            localUser: localStorage.getItem('current_user')
          });
          
          this.notificationService.success('auth.loginSuccess');
          this.router.navigate(['/dashboard']);
        })
      ),
    { dispatch: false }
  );

  loginFailure$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AuthActions.loginFailure),
        tap(({ error }) => {
          this.notificationService.error(error);
        })
      ),
    { dispatch: false }
  );

  register$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AuthActions.register),
      exhaustMap(({ registration }) =>
        this.authService.register(registration).pipe(
          map((user) =>
            AuthActions.registerSuccess({ user })
          ),
          catchError((error) =>
            of(AuthActions.registerFailure({ error: error.message || 'Registration failed' }))
          )
        )
      )
    )
  );

  registerSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AuthActions.registerSuccess),
        tap(() => {
          this.notificationService.success('Registration successful! Please log in.');
          this.router.navigate(['/auth/login']);
        })
      ),
    { dispatch: false }
  );

  registerFailure$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AuthActions.registerFailure),
        tap(({ error }) => {
          this.notificationService.error(error);
        })
      ),
    { dispatch: false }
  );

  logout$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AuthActions.logout),
      exhaustMap(() =>
        this.authService.logout().pipe(
          map(() => AuthActions.logoutSuccess()),
          catchError((error) =>
            of(AuthActions.logoutFailure({ error: error.message || 'Logout failed' }))
          )
        )
      )
    )
  );

  logoutSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AuthActions.logoutSuccess),
        tap(() => {
          this.router.navigate(['/auth/login']);
        })
      ),
    { dispatch: false }
  );

  forgotPassword$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AuthActions.forgotPassword),
      exhaustMap(({ email }) =>
        this.authService.forgotPassword({ email }).pipe(
          map(() => AuthActions.forgotPasswordSuccess()),
          catchError((error) =>
            of(AuthActions.forgotPasswordFailure({ error: error.message || 'Request failed' }))
          )
        )
      )
    )
  );

  forgotPasswordSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AuthActions.forgotPasswordSuccess),
        tap(() => {
          this.notificationService.success('auth.forgotPasswordSuccess');
        })
      ),
    { dispatch: false }
  );

  forgotPasswordFailure$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AuthActions.forgotPasswordFailure),
        tap(({ error }) => {
          this.notificationService.error(error);
        })
      ),
    { dispatch: false }
  );

  resetPassword$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AuthActions.resetPassword),
      exhaustMap(({ token, newPassword }) =>
        this.authService.resetPassword({ token, newPassword }).pipe(
          map(() => AuthActions.resetPasswordSuccess()),
          catchError((error) =>
            of(AuthActions.resetPasswordFailure({ error: error.message || 'Reset failed' }))
          )
        )
      )
    )
  );

  resetPasswordSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AuthActions.resetPasswordSuccess),
        tap(() => {
          this.notificationService.success('auth.resetPasswordSuccess');
          this.router.navigate(['/auth/login']);
        })
      ),
    { dispatch: false }
  );

  resetPasswordFailure$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AuthActions.resetPasswordFailure),
        tap(({ error }) => {
          this.notificationService.error(error);
        })
      ),
    { dispatch: false }
  );

  loadCurrentUser$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AuthActions.loadCurrentUser),
      exhaustMap(() =>
        this.authService.getCurrentUser().pipe(
          map((user) => AuthActions.loadCurrentUserSuccess({ user })),
          catchError((error) =>
            of(AuthActions.loadCurrentUserFailure({ error: error.message }))
          )
        )
      )
    )
  );
}
