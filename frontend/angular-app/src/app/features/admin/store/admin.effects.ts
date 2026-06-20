import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { catchError, exhaustMap, map } from 'rxjs/operators';
import * as AdminActions from './admin.actions';
import { UsersService } from '../services/users.service';
import { TenantsService } from '../services/tenants.service';
import { NotificationService } from '../../../core/services/notification.service';

@Injectable()
export class AdminEffects {
  private actions$ = inject(Actions);
  private usersService = inject(UsersService);
  private tenantsService = inject(TenantsService);
  private notificationService = inject(NotificationService);
  // ============================================
  // Users Effects
  // ============================================

  loadUsers$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AdminActions.loadUsers),
      exhaustMap(({ pagination }) =>
        this.usersService.getUsers(pagination).pipe(
          map((response) => AdminActions.loadUsersSuccess({ response })),
          catchError((error) =>
            of(AdminActions.loadUsersFailure({ error: error.message }))
          )
        )
      )
    )
  );

  loadUserById$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AdminActions.loadUserById),
      exhaustMap(({ id }) =>
        this.usersService.getUserById(id).pipe(
          map((user) => AdminActions.loadUserByIdSuccess({ user })),
          catchError((error) =>
            of(AdminActions.loadUserByIdFailure({ error: error.message }))
          )
        )
      )
    )
  );

  createUser$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AdminActions.createUser),
      exhaustMap(({ user }) =>
        this.usersService.createUser(user).pipe(
          map((createdUser) => AdminActions.createUserSuccess({ user: createdUser })),
          catchError((error) =>
            of(AdminActions.createUserFailure({ error: error.message }))
          )
        )
      )
    )
  );

  updateUser$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AdminActions.updateUser),
      exhaustMap(({ id, user }) =>
        this.usersService.updateUser(id, user).pipe(
          map((updatedUser) => AdminActions.updateUserSuccess({ user: updatedUser })),
          catchError((error) =>
            of(AdminActions.updateUserFailure({ error: error.message }))
          )
        )
      )
    )
  );

  deleteUser$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AdminActions.deleteUser),
      exhaustMap(({ id }) =>
        this.usersService.deleteUser(id).pipe(
          map(() => AdminActions.deleteUserSuccess({ id })),
          catchError((error) =>
            of(AdminActions.deleteUserFailure({ error: error.message }))
          )
        )
      )
    )
  );

  updateUserRoles$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AdminActions.updateUserRoles),
      exhaustMap(({ id, roles }) =>
        this.usersService.updateUserRoles(id, roles).pipe(
          map((user) => AdminActions.updateUserRolesSuccess({ user })),
          catchError((error) =>
            of(AdminActions.updateUserRolesFailure({ error: error.message }))
          )
        )
      )
    )
  );

  // ============================================
  // Tenants Effects
  // ============================================

  loadTenants$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AdminActions.loadTenants),
      exhaustMap(({ pagination }) =>
        this.tenantsService.getTenants(pagination).pipe(
          map((response) => AdminActions.loadTenantsSuccess({ response })),
          catchError((error) =>
            of(AdminActions.loadTenantsFailure({ error: error.message }))
          )
        )
      )
    )
  );

  loadTenantById$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AdminActions.loadTenantById),
      exhaustMap(({ id }) =>
        this.tenantsService.getTenantById(id).pipe(
          map((tenant) => AdminActions.loadTenantByIdSuccess({ tenant })),
          catchError((error) =>
            of(AdminActions.loadTenantByIdFailure({ error: error.message }))
          )
        )
      )
    )
  );

  createTenant$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AdminActions.createTenant),
      exhaustMap(({ tenant }) =>
        this.tenantsService.createTenant(tenant).pipe(
          map((createdTenant) => AdminActions.createTenantSuccess({ tenant: createdTenant })),
          catchError((error) =>
            of(AdminActions.createTenantFailure({ error: error.message }))
          )
        )
      )
    )
  );

  updateTenant$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AdminActions.updateTenant),
      exhaustMap(({ id, tenant }) =>
        this.tenantsService.updateTenant(id, tenant).pipe(
          map((updatedTenant) => AdminActions.updateTenantSuccess({ tenant: updatedTenant })),
          catchError((error) =>
            of(AdminActions.updateTenantFailure({ error: error.message }))
          )
        )
      )
    )
  );

  deleteTenant$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AdminActions.deleteTenant),
      exhaustMap(({ id }) =>
        this.tenantsService.deleteTenant(id).pipe(
          map(() => AdminActions.deleteTenantSuccess({ id })),
          catchError((error) =>
            of(AdminActions.deleteTenantFailure({ error: error.message }))
          )
        )
      )
    )
  );

  // ============================================
  // Notification Effects
  // ============================================

  createUserSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AdminActions.createUserSuccess),
        map(() => this.notificationService.success('User created successfully'))
      ),
    { dispatch: false }
  );

  updateUserSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AdminActions.updateUserSuccess),
        map(() => this.notificationService.success('User updated successfully'))
      ),
    { dispatch: false }
  );

  deleteUserSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AdminActions.deleteUserSuccess),
        map(() => this.notificationService.success('User deleted successfully'))
      ),
    { dispatch: false }
  );

  updateUserRolesSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AdminActions.updateUserRolesSuccess),
        map(() => this.notificationService.success('User roles updated successfully'))
      ),
    { dispatch: false }
  );

  createTenantSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AdminActions.createTenantSuccess),
        map(() => this.notificationService.success('Tenant created successfully'))
      ),
    { dispatch: false }
  );

  updateTenantSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AdminActions.updateTenantSuccess),
        map(() => this.notificationService.success('Tenant updated successfully'))
      ),
    { dispatch: false }
  );

  deleteTenantSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AdminActions.deleteTenantSuccess),
        map(() => this.notificationService.success('Tenant deleted successfully'))
      ),
    { dispatch: false }
  );

  loadFailure$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(
          AdminActions.loadUsersFailure,
          AdminActions.loadUserByIdFailure,
          AdminActions.createUserFailure,
          AdminActions.updateUserFailure,
          AdminActions.deleteUserFailure,
          AdminActions.updateUserRolesFailure,
          AdminActions.loadTenantsFailure,
          AdminActions.loadTenantByIdFailure,
          AdminActions.createTenantFailure,
          AdminActions.updateTenantFailure,
          AdminActions.deleteTenantFailure
        ),
        map(({ error }) => this.notificationService.error(error))
      ),
    { dispatch: false }
  );
}
