import { inject } from '@angular/core';
import { Store } from '@ngrx/store';
import { restoreAuthState } from '../../features/auth/store/auth.actions';
import { AuthService } from '../services/auth.service';
import { User } from '../models/auth.model';
import { environment } from '../../../environments/environment';

/**
 * Authentication initializer
 * Restores authentication state from localStorage before app starts
 */
export function initializeAuth() {
  const store = inject(Store);
  const authService = inject(AuthService);

  return () => {
    // Check if we have a token in localStorage
    const accessToken = authService.getAccessToken();
    const refreshToken = authService.getRefreshToken();
    const userJson = localStorage.getItem(environment.authConfig.userKey);
    
    console.log('🚀 AUTH INITIALIZER:', { 
      hasToken: !!accessToken, 
      hasRefreshToken: !!refreshToken,
      hasUser: !!userJson,
      tokenPreview: accessToken ? accessToken.substring(0, 20) + '...' : null
    });

    // If we have all required data, restore auth state
    if (accessToken && refreshToken && userJson && 
        accessToken !== 'undefined' && refreshToken !== 'undefined' && userJson !== 'undefined') {
      try {
        const user: User = JSON.parse(userJson);
        console.log('✅ Restoring auth state from localStorage:', { userId: user.id, email: user.email });
        
        // Dispatch action to restore state in NgRx store
        store.dispatch(restoreAuthState({ user, accessToken, refreshToken }));
      } catch (error) {
        console.error('❌ Failed to parse user from localStorage:', error);
        localStorage.removeItem(environment.authConfig.userKey);
      }
    } else {
      console.log('⚠️ No complete auth state to restore');
    }
    
    // Return resolved promise to allow app to continue
    return Promise.resolve();
  };
}
