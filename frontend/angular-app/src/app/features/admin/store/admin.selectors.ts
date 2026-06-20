import { createFeatureSelector, createSelector } from '@ngrx/store';
import { AdminState } from './admin.reducer';

export const selectAdminState = createFeatureSelector<AdminState>('admin');

// ============================================
// Users Selectors
// ============================================

export const selectUsers = createSelector(
  selectAdminState,
  (state) => state.users
);

export const selectSelectedUser = createSelector(
  selectAdminState,
  (state) => state.selectedUser
);

export const selectUsersPagination = createSelector(
  selectAdminState,
  (state) => state.usersPagination
);

export const selectActiveUsersCount = createSelector(
  selectUsers,
  (users) => users.filter((user) => user.enabled).length
);

export const selectAdminUsers = createSelector(
  selectUsers,
  (users) => users.filter((user) => user.roles.some((role) => role.name === 'ADMIN'))
);

// ============================================
// Tenants Selectors
// ============================================

export const selectTenants = createSelector(
  selectAdminState,
  (state) => state.tenants
);

export const selectSelectedTenant = createSelector(
  selectAdminState,
  (state) => state.selectedTenant
);

export const selectTenantsPagination = createSelector(
  selectAdminState,
  (state) => state.tenantsPagination
);

export const selectActiveTenantsCount = createSelector(
  selectTenants,
  (tenants) => tenants.filter((tenant) => tenant.enabled).length
);

// ============================================
// Loading & Error Selectors
// ============================================

export const selectAdminLoading = createSelector(
  selectAdminState,
  (state) => state.loading
);

export const selectAdminError = createSelector(
  selectAdminState,
  (state) => state.error
);
