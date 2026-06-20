import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';

/**
 * Tenant Context Interceptor
 * Adds tenant ID header to outgoing requests for multi-tenant isolation
 */
export const tenantContextInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const tenantId = authService.getTenantId();

  // Skip adding tenant header for auth endpoints
  const isAuthEndpoint = req.url.includes('/auth/');

  if (tenantId && !isAuthEndpoint) {
    req = req.clone({
      setHeaders: {
        'X-Tenant-Id': tenantId.toString()
      }
    });
  }

  return next(req);
};
