import { createFeatureSelector, createSelector } from '@ngrx/store';
import { AuthState } from './auth.reducer';
import { UserRole } from '../../../core/models/auth.model';

export const selectAuthState = createFeatureSelector<AuthState>('auth');

export const selectUser = createSelector(
  selectAuthState,
  (state) => state.user
);

export const selectIsAuthenticated = createSelector(
  selectAuthState,
  (state) => state.isAuthenticated
);

export const selectAuthLoading = createSelector(
  selectAuthState,
  (state) => state.loading
);

export const selectAuthError = createSelector(
  selectAuthState,
  (state) => state.error
);

export const selectForgotPasswordSuccess = createSelector(
  selectAuthState,
  (state) => state.forgotPasswordSuccess
);

export const selectResetPasswordSuccess = createSelector(
  selectAuthState,
  (state) => state.resetPasswordSuccess
);

export const selectUserRoles = createSelector(
  selectUser,
  (user) => user?.roles || []
);

export const selectIsAdmin = createSelector(
  selectUserRoles,
  (roles) => roles.includes(UserRole.ADMIN)
);

export const selectIsManager = createSelector(
  selectUserRoles,
  (roles) => roles.includes(UserRole.MANAGER) || roles.includes(UserRole.ADMIN)
);
