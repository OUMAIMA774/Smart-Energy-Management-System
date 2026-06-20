import { createAction, props } from '@ngrx/store';

// ============================================
// User Interfaces
// ============================================

export interface User {
  id: string;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  roles: UserRole[];
  tenantId: string;
  tenantName?: string;
  enabled: boolean;
  createdAt: Date;
  updatedAt: Date;
  lastLoginAt?: Date;
}

export interface UserRole {
  id: string;
  name: 'ADMIN' | 'MANAGER' | 'ANALYST' | 'VIEWER';
}

export interface CreateUserRequest {
  username: string;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  roles: string[];
  tenantId: string;
  enabled: boolean;
}

export interface UpdateUserRequest {
  email?: string;
  firstName?: string;
  lastName?: string;
  roles?: string[];
  enabled?: boolean;
}

export interface UsersResponse {
  content: User[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}

// ============================================
// Tenant Interfaces
// ============================================

export interface Tenant {
  id: string;
  name: string;
  contactEmail: string;
  contactPhone: string;
  address: string;
  enabled: boolean;
  maxSensors: number;
  maxUsers: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateTenantRequest {
  name: string;
  contactEmail: string;
  contactPhone: string;
  address: string;
  enabled: boolean;
  maxSensors: number;
  maxUsers: number;
}

export interface UpdateTenantRequest {
  name?: string;
  contactEmail?: string;
  contactPhone?: string;
  address?: string;
  enabled?: boolean;
  maxSensors?: number;
  maxUsers?: number;
}

export interface TenantsResponse {
  content: Tenant[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}

// ============================================
// Pagination
// ============================================

export interface PaginationParams {
  page: number;
  size: number;
}

// ============================================
// User Actions
// ============================================

export const loadUsers = createAction(
  '[Admin] Load Users',
  props<{ pagination: PaginationParams }>()
);

export const loadUsersSuccess = createAction(
  '[Admin] Load Users Success',
  props<{ response: UsersResponse }>()
);

export const loadUsersFailure = createAction(
  '[Admin] Load Users Failure',
  props<{ error: string }>()
);

export const loadUserById = createAction(
  '[Admin] Load User By Id',
  props<{ id: string }>()
);

export const loadUserByIdSuccess = createAction(
  '[Admin] Load User By Id Success',
  props<{ user: User }>()
);

export const loadUserByIdFailure = createAction(
  '[Admin] Load User By Id Failure',
  props<{ error: string }>()
);

export const createUser = createAction(
  '[Admin] Create User',
  props<{ user: CreateUserRequest }>()
);

export const createUserSuccess = createAction(
  '[Admin] Create User Success',
  props<{ user: User }>()
);

export const createUserFailure = createAction(
  '[Admin] Create User Failure',
  props<{ error: string }>()
);

export const updateUser = createAction(
  '[Admin] Update User',
  props<{ id: string; user: UpdateUserRequest }>()
);

export const updateUserSuccess = createAction(
  '[Admin] Update User Success',
  props<{ user: User }>()
);

export const updateUserFailure = createAction(
  '[Admin] Update User Failure',
  props<{ error: string }>()
);

export const deleteUser = createAction(
  '[Admin] Delete User',
  props<{ id: string }>()
);

export const deleteUserSuccess = createAction(
  '[Admin] Delete User Success',
  props<{ id: string }>()
);

export const deleteUserFailure = createAction(
  '[Admin] Delete User Failure',
  props<{ error: string }>()
);

export const updateUserRoles = createAction(
  '[Admin] Update User Roles',
  props<{ id: string; roles: string[] }>()
);

export const updateUserRolesSuccess = createAction(
  '[Admin] Update User Roles Success',
  props<{ user: User }>()
);

export const updateUserRolesFailure = createAction(
  '[Admin] Update User Roles Failure',
  props<{ error: string }>()
);

// ============================================
// Tenant Actions
// ============================================

export const loadTenants = createAction(
  '[Admin] Load Tenants',
  props<{ pagination: PaginationParams }>()
);

export const loadTenantsSuccess = createAction(
  '[Admin] Load Tenants Success',
  props<{ response: TenantsResponse }>()
);

export const loadTenantsFailure = createAction(
  '[Admin] Load Tenants Failure',
  props<{ error: string }>()
);

export const loadTenantById = createAction(
  '[Admin] Load Tenant By Id',
  props<{ id: string }>()
);

export const loadTenantByIdSuccess = createAction(
  '[Admin] Load Tenant By Id Success',
  props<{ tenant: Tenant }>()
);

export const loadTenantByIdFailure = createAction(
  '[Admin] Load Tenant By Id Failure',
  props<{ error: string }>()
);

export const createTenant = createAction(
  '[Admin] Create Tenant',
  props<{ tenant: CreateTenantRequest }>()
);

export const createTenantSuccess = createAction(
  '[Admin] Create Tenant Success',
  props<{ tenant: Tenant }>()
);

export const createTenantFailure = createAction(
  '[Admin] Create Tenant Failure',
  props<{ error: string }>()
);

export const updateTenant = createAction(
  '[Admin] Update Tenant',
  props<{ id: string; tenant: UpdateTenantRequest }>()
);

export const updateTenantSuccess = createAction(
  '[Admin] Update Tenant Success',
  props<{ tenant: Tenant }>()
);

export const updateTenantFailure = createAction(
  '[Admin] Update Tenant Failure',
  props<{ error: string }>()
);

export const deleteTenant = createAction(
  '[Admin] Delete Tenant',
  props<{ id: string }>()
);

export const deleteTenantSuccess = createAction(
  '[Admin] Delete Tenant Success',
  props<{ id: string }>()
);

export const deleteTenantFailure = createAction(
  '[Admin] Delete Tenant Failure',
  props<{ error: string }>()
);

// ============================================
// Utility Actions
// ============================================

export const clearAdminError = createAction('[Admin] Clear Error');
