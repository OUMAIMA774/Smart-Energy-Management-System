import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, BehaviorSubject, throwError, timer } from 'rxjs';
import { map, tap, catchError, switchMap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import {
  User,
  UserRole,
  LoginRequest,
  LoginResponse,
  RefreshTokenRequest,
  RefreshTokenResponse,
  RegisterRequest,
  ChangePasswordRequest,
  ForgotPasswordRequest,
  ResetPasswordRequest
} from '../models/auth.model';

/**
 * API Response wrapper
 */
interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  statusCode: number;
  timestamp: string;
}

/**
 * Authentication service
 * Manages user authentication, JWT tokens, and user session
 */
@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);

  private readonly API_URL = `${environment.apiUrl}/auth`;
  private readonly TOKEN_KEY = environment.authConfig.tokenKey;
  private readonly REFRESH_TOKEN_KEY = environment.authConfig.refreshTokenKey;
  private readonly USER_KEY = environment.authConfig.userKey;

  // Current user as signal
  private currentUserSubject = new BehaviorSubject<User | null>(this.getUserFromStorage());
  public currentUser$ = this.currentUserSubject.asObservable();
  public currentUserSignal = signal<User | null>(this.getUserFromStorage());

  // Computed authentication state
  public isAuthenticated = computed(() => this.currentUserSignal() !== null);
  public isAdmin = computed(() => this.currentUserSignal()?.roles.includes(UserRole.ADMIN) ?? false);
  public isManager = computed(() => this.currentUserSignal()?.roles.includes(UserRole.MANAGER) ?? false);

  private tokenRefreshTimer?: ReturnType<typeof setTimeout>;

  constructor() {
    // Subscribe to user changes to update signal
    this.currentUser$.subscribe(user => this.currentUserSignal.set(user));
    
    // Start token refresh if user is logged in
    const token = this.getAccessToken();
    if (token && token !== 'undefined' && this.currentUserSignal()) {
      this.scheduleTokenRefresh();
    }
  }

  /**
   * Login user with email and password
   */
  login(credentials: LoginRequest): Observable<LoginResponse> {
    return this.http.post<ApiResponse<LoginResponse>>(`${this.API_URL}/login`, credentials).pipe(
      map(response => response.data),
      catchError(error => {
        console.error('Login failed:', error);
        return throwError(() => error);
      })
    );
  }

  /**
   * Register new user
   */
  register(request: RegisterRequest): Observable<User> {
    return this.http.post<ApiResponse<User>>(`${this.API_URL}/register`, request).pipe(
      map(response => response.data)
    );
  }

  /**
   * Logout current user
   */
  logout(): Observable<void> {
    const refreshToken = this.getRefreshToken();
    
    return this.http.post<void>(`${this.API_URL}/logout`, { refreshToken }).pipe(
      tap(() => this.handleLogout()),
      catchError(error => {
        // Still logout locally even if server request fails
        this.handleLogout();
        return throwError(() => error);
      })
    );
  }

  /**
   * Refresh access token
   */
  refreshToken(): Observable<RefreshTokenResponse> {
    const refreshToken = this.getRefreshToken();
    
    if (!refreshToken) {
      this.handleLogout();
      return throwError(() => new Error('No refresh token available'));
    }

    const request: RefreshTokenRequest = { refreshToken };
    
    return this.http.post<ApiResponse<RefreshTokenResponse>>(`${this.API_URL}/refresh`, request).pipe(
      map(response => response.data),
      tap(response => {
        this.setAccessToken(response.accessToken);
        this.setRefreshToken(response.refreshToken);
        this.scheduleTokenRefresh();
      }),
      catchError(error => {
        console.error('Token refresh failed:', error);
        this.handleLogout();
        return throwError(() => error);
      })
    );
  }

  /**
   * Change password for current user
   */
  changePassword(request: ChangePasswordRequest): Observable<void> {
    return this.http.put<void>(`${this.API_URL}/change-password`, request);
  }

  /**
   * Request password reset
   */
  forgotPassword(request: ForgotPasswordRequest): Observable<void> {
    return this.http.post<void>(`${this.API_URL}/forgot-password`, request);
  }

  /**
   * Reset password with token
   */
  resetPassword(request: ResetPasswordRequest): Observable<void> {
    return this.http.post<void>(`${this.API_URL}/reset-password`, request);
  }

  /**
   * Get current user profile
   */
  getCurrentUser(): Observable<User> {
    return this.http.get<ApiResponse<User>>(`${this.API_URL}/me`).pipe(
      map(response => response.data),
      tap(user => {
        this.setUser(user);
        this.currentUserSubject.next(user);
      })
    );
  }

  /**
   * Get access token from memory/storage
   */
  getAccessToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  /**
   * Get refresh token from storage
   */
  getRefreshToken(): string | null {
    return localStorage.getItem(this.REFRESH_TOKEN_KEY);
  }

  /**
   * Check if user has specific role
   */
  hasRole(role: string): boolean {
    return this.currentUserSignal()?.roles.includes(role as any) ?? false;
  }

  /**
   * Check if user has any of the specified roles
   */
  hasAnyRole(roles: string[]): boolean {
    const userRoles = this.currentUserSignal()?.roles ?? [];
    return roles.some(role => userRoles.includes(role as any));
  }

  /**
   * Get current tenant ID
   */
  getTenantId(): string | null {
    return this.currentUserSignal()?.tenantId ?? null;
  }

  // Private helper methods

  private handleLogout(): void {
    this.clearTokenRefreshTimer();
    this.clearStorage();
    this.currentUserSubject.next(null);
    this.router.navigate(['/auth/login']);
  }

  /**
   * Save login data (tokens and user) to storage
   */
  saveLoginData(accessToken: string, refreshToken: string, user: User): void {
    console.log('🚀 SAVING LOGIN DATA - START');
    console.log('Storage available:', typeof(Storage) !== 'undefined');
    console.log('localStorage exists:', typeof localStorage !== 'undefined');
    
    // Test if we can write to localStorage
    try {
      localStorage.setItem('__test__', 'test');
      const testValue = localStorage.getItem('__test__');
      localStorage.removeItem('__test__');
      console.log('✅ localStorage write test:', testValue === 'test' ? 'PASSED' : 'FAILED');
    } catch (e) {
      console.error('❌ localStorage write test FAILED:', e);
      alert('ERREUR: localStorage est bloqué! Vérifiez que vous n\'êtes pas en mode navigation privée.');
    }
    
    this.setAccessToken(accessToken);
    this.setRefreshToken(refreshToken);
    this.setUser(user);
    this.currentUserSubject.next(user);
    
    console.log('🏁 SAVING LOGIN DATA - END');
  }

  private setAccessToken(token: string): void {
    try {
      localStorage.setItem(this.TOKEN_KEY, token);
      console.log('✅ Token saved to localStorage:', this.TOKEN_KEY, token.substring(0, 20) + '...');
      console.log('🔍 Verification - reading back:', localStorage.getItem(this.TOKEN_KEY)?.substring(0, 20) + '...');
    } catch (error) {
      console.error('❌ FAILED to save access token to localStorage:', error);
      console.error('Storage quota:', (navigator as any).storage?.estimate?.());
    }
  }

  private setRefreshToken(token: string): void {
    try {
      localStorage.setItem(this.REFRESH_TOKEN_KEY, token);
      console.log('✅ Refresh token saved to localStorage:', this.REFRESH_TOKEN_KEY);
    } catch (error) {
      console.error('❌ FAILED to save refresh token to localStorage:', error);
    }
  }

  private setUser(user: User): void {
    try {
      const userJson = JSON.stringify(user);
      localStorage.setItem(this.USER_KEY, userJson);
      console.log('✅ User saved to localStorage:', this.USER_KEY, user.email);
    } catch (error) {
      console.error('❌ FAILED to save user to localStorage:', error);
    }
  }

  private getUserFromStorage(): User | null {
    const userJson = localStorage.getItem(this.USER_KEY);
    if (!userJson || userJson === 'undefined' || userJson === 'null') {
      return null;
    }
    try {
      return JSON.parse(userJson);
    } catch (error) {
      console.error('Error parsing user from storage:', error);
      localStorage.removeItem(this.USER_KEY);
      return null;
    }
  }

  private clearStorage(): void {
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.REFRESH_TOKEN_KEY);
    localStorage.removeItem(this.USER_KEY);
  }

  private scheduleTokenRefresh(): void {
    this.clearTokenRefreshTimer();
    
    // Refresh token before expiry (configured interval, default 4 minutes)
    this.tokenRefreshTimer = setTimeout(() => {
      this.refreshToken().subscribe({
        error: (err) => console.error('Automatic token refresh failed:', err)
      });
    }, environment.tokenRefreshInterval);
  }

  private clearTokenRefreshTimer(): void {
    if (this.tokenRefreshTimer) {
      clearTimeout(this.tokenRefreshTimer);
      this.tokenRefreshTimer = undefined;
    }
  }
}
