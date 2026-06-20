import { createReducer, on } from '@ngrx/store';
import * as AdminActions from './admin.actions';
import { User, Tenant } from './admin.actions';

export interface AdminState {
  users: User[];
  selectedUser: User | null;
  usersPagination: {
    totalElements: number;
    totalPages: number;
    currentPage: number;
    pageSize: number;
  };
  tenants: Tenant[];
  selectedTenant: Tenant | null;
  tenantsPagination: {
    totalElements: number;
    totalPages: number;
    currentPage: number;
    pageSize: number;
  };
  loading: boolean;
  error: string | null;
}

export const initialState: AdminState = {
  users: [],
  selectedUser: null,
  usersPagination: {
    totalElements: 0,
    totalPages: 0,
    currentPage: 0,
    pageSize: 10,
  },
  tenants: [],
  selectedTenant: null,
  tenantsPagination: {
    totalElements: 0,
    totalPages: 0,
    currentPage: 0,
    pageSize: 10,
  },
  loading: false,
  error: null,
};

export const adminReducer = createReducer(
  initialState,

  // ============================================
  // Load Users
  // ============================================
  on(AdminActions.loadUsers, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(AdminActions.loadUsersSuccess, (state, { response }) => ({
    ...state,
    users: response.content,
    usersPagination: {
      totalElements: response.totalElements,
      totalPages: response.totalPages,
      currentPage: response.number,
      pageSize: response.size,
    },
    loading: false,
  })),
  on(AdminActions.loadUsersFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),

  // ============================================
  // Load User By Id
  // ============================================
  on(AdminActions.loadUserById, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(AdminActions.loadUserByIdSuccess, (state, { user }) => ({
    ...state,
    selectedUser: user,
    loading: false,
  })),
  on(AdminActions.loadUserByIdFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),

  // ============================================
  // Create User
  // ============================================
  on(AdminActions.createUser, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(AdminActions.createUserSuccess, (state, { user }) => ({
    ...state,
    users: [...state.users, user],
    usersPagination: {
      ...state.usersPagination,
      totalElements: state.usersPagination.totalElements + 1,
    },
    loading: false,
  })),
  on(AdminActions.createUserFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),

  // ============================================
  // Update User
  // ============================================
  on(AdminActions.updateUser, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(AdminActions.updateUserSuccess, (state, { user }) => ({
    ...state,
    users: state.users.map((u) => (u.id === user.id ? user : u)),
    selectedUser: state.selectedUser?.id === user.id ? user : state.selectedUser,
    loading: false,
  })),
  on(AdminActions.updateUserFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),

  // ============================================
  // Delete User
  // ============================================
  on(AdminActions.deleteUser, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(AdminActions.deleteUserSuccess, (state, { id }) => ({
    ...state,
    users: state.users.filter((u) => u.id !== id),
    usersPagination: {
      ...state.usersPagination,
      totalElements: state.usersPagination.totalElements - 1,
    },
    selectedUser: state.selectedUser?.id === id ? null : state.selectedUser,
    loading: false,
  })),
  on(AdminActions.deleteUserFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),

  // ============================================
  // Update User Roles
  // ============================================
  on(AdminActions.updateUserRoles, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(AdminActions.updateUserRolesSuccess, (state, { user }) => ({
    ...state,
    users: state.users.map((u) => (u.id === user.id ? user : u)),
    selectedUser: state.selectedUser?.id === user.id ? user : state.selectedUser,
    loading: false,
  })),
  on(AdminActions.updateUserRolesFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),

  // ============================================
  // Load Tenants
  // ============================================
  on(AdminActions.loadTenants, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(AdminActions.loadTenantsSuccess, (state, { response }) => ({
    ...state,
    tenants: response.content,
    tenantsPagination: {
      totalElements: response.totalElements,
      totalPages: response.totalPages,
      currentPage: response.number,
      pageSize: response.size,
    },
    loading: false,
  })),
  on(AdminActions.loadTenantsFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),

  // ============================================
  // Load Tenant By Id
  // ============================================
  on(AdminActions.loadTenantById, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(AdminActions.loadTenantByIdSuccess, (state, { tenant }) => ({
    ...state,
    selectedTenant: tenant,
    loading: false,
  })),
  on(AdminActions.loadTenantByIdFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),

  // ============================================
  // Create Tenant
  // ============================================
  on(AdminActions.createTenant, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(AdminActions.createTenantSuccess, (state, { tenant }) => ({
    ...state,
    tenants: [...state.tenants, tenant],
    tenantsPagination: {
      ...state.tenantsPagination,
      totalElements: state.tenantsPagination.totalElements + 1,
    },
    loading: false,
  })),
  on(AdminActions.createTenantFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),

  // ============================================
  // Update Tenant
  // ============================================
  on(AdminActions.updateTenant, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(AdminActions.updateTenantSuccess, (state, { tenant }) => ({
    ...state,
    tenants: state.tenants.map((t) => (t.id === tenant.id ? tenant : t)),
    selectedTenant: state.selectedTenant?.id === tenant.id ? tenant : state.selectedTenant,
    loading: false,
  })),
  on(AdminActions.updateTenantFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),

  // ============================================
  // Delete Tenant
  // ============================================
  on(AdminActions.deleteTenant, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(AdminActions.deleteTenantSuccess, (state, { id }) => ({
    ...state,
    tenants: state.tenants.filter((t) => t.id !== id),
    tenantsPagination: {
      ...state.tenantsPagination,
      totalElements: state.tenantsPagination.totalElements - 1,
    },
    selectedTenant: state.selectedTenant?.id === id ? null : state.selectedTenant,
    loading: false,
  })),
  on(AdminActions.deleteTenantFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),

  // ============================================
  // Utility
  // ============================================
  on(AdminActions.clearAdminError, (state) => ({
    ...state,
    error: null,
  }))
);
