import { inject } from '@angular/core';
import { Router, CanActivateFn, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { NotificationService } from '../services/notification.service';

/**
 * Auth Guard
 * Protects routes that require authentication
 */
export const authGuard: CanActivateFn = (
  route: ActivatedRouteSnapshot,
  state: RouterStateSnapshot
) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const notificationService = inject(NotificationService);

  // Check if user is authenticated (using computed signal) AND has valid token
  const hasToken = authService.getAccessToken() !== null;
  if (authService.isAuthenticated() && hasToken) {
    return true;
  }

  notificationService.warning('Please login to access this page');
  router.navigate(['/auth/login'], { queryParams: { returnUrl: state.url } });
  return false;
};

/**
 * Role Guard Factory
 * Creates a guard that checks if user has required roles
 */
export function roleGuard(allowedRoles: string[]): CanActivateFn {
  return (route: ActivatedRouteSnapshot, state: RouterStateSnapshot) => {
    const authService = inject(AuthService);
    const router = inject(Router);
    const notificationService = inject(NotificationService);

    if (!authService.isAuthenticated()) {
      notificationService.warning('Please login to access this page');
      router.navigate(['/auth/login'], { queryParams: { returnUrl: state.url } });
      return false;
    }

    if (authService.hasAnyRole(allowedRoles)) {
      return true;
    }

    notificationService.error('You do not have permission to access this page');
    router.navigate(['/dashboard']);
    return false;
  };
}

/**
 * Admin Guard
 * Protects routes that require admin role
 */
export const adminGuard: CanActivateFn = roleGuard(['ADMIN']);

/**
 * Manager Guard
 * Protects routes that require manager or admin role
 */
export const managerGuard: CanActivateFn = roleGuard(['ADMIN', 'MANAGER']);
