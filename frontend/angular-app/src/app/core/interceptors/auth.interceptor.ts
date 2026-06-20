import { HttpInterceptorFn } from '@angular/common/http';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  // Skip interceptor for auth endpoints
  if (req.url.includes('/api/v1/auth/login') || 
      req.url.includes('/api/v1/auth/register') ||
      req.url.includes('/api/v1/auth/refresh')) {
    return next(req);
  }

  // Get access token from localStorage
  const accessToken = localStorage.getItem('access_token');
  
  console.log('🔒 AUTH INTERCEPTOR:', { 
    url: req.url, 
    hasToken: !!accessToken,
    tokenPreview: accessToken ? accessToken.substring(0, 20) + '...' : null
  });

  // Clone request and add Authorization header if token exists
  if (accessToken) {
    const clonedReq = req.clone({
      setHeaders: {
        Authorization: `Bearer ${accessToken}`
      }
    });
    
    console.log('📤 SENDING REQUEST WITH HEADER:', {
      url: clonedReq.url,
      authHeader: clonedReq.headers.get('Authorization')?.substring(0, 30) + '...'
    });
    
    return next(clonedReq);
  }

  return next(req);
};
