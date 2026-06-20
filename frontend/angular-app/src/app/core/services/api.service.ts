import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

/**
 * Base API service for HTTP operations
 * Provides common methods for GET, POST, PUT, DELETE requests
 */
@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private http = inject(HttpClient);
  private readonly API_URL = environment.apiUrl;

  /**
   * GET request
   */
  get<T>(path: string, params?: HttpParams | Record<string, any>): Observable<T> {
    const httpParams = this.buildParams(params);
    return this.http.get<T>(`${this.API_URL}${path}`, { params: httpParams });
  }

  /**
   * POST request
   */
  post<T>(path: string, body: any = {}, options?: { params?: HttpParams | Record<string, any> }): Observable<T> {
    const httpParams = options?.params ? this.buildParams(options.params) : undefined;
    return this.http.post<T>(`${this.API_URL}${path}`, body, { params: httpParams });
  }

  /**
   * PUT request
   */
  put<T>(path: string, body: any = {}, options?: { params?: HttpParams | Record<string, any> }): Observable<T> {
    const httpParams = options?.params ? this.buildParams(options.params) : undefined;
    return this.http.put<T>(`${this.API_URL}${path}`, body, { params: httpParams });
  }

  /**
   * DELETE request
   */
  delete<T>(path: string, params?: HttpParams | Record<string, any>): Observable<T> {
    const httpParams = this.buildParams(params);
    return this.http.delete<T>(`${this.API_URL}${path}`, { params: httpParams });
  }

  /**
   * PATCH request
   */
  patch<T>(path: string, body: any = {}, options?: { params?: HttpParams | Record<string, any> }): Observable<T> {
    const httpParams = options?.params ? this.buildParams(options.params) : undefined;
    return this.http.patch<T>(`${this.API_URL}${path}`, body, { params: httpParams });
  }

  /**
   * Download file (blob response)
   */
  downloadFile(path: string, params?: HttpParams | Record<string, any>): Observable<Blob> {
    const httpParams = this.buildParams(params);
    return this.http.get(`${this.API_URL}${path}`, {
      params: httpParams,
      responseType: 'blob'
    });
  }

  /**
   * Upload file
   */
  uploadFile<T>(path: string, file: File, additionalData?: Record<string, any>): Observable<T> {
    const formData = new FormData();
    formData.append('file', file, file.name);
    
    if (additionalData) {
      Object.keys(additionalData).forEach(key => {
        formData.append(key, additionalData[key]);
      });
    }

    return this.http.post<T>(`${this.API_URL}${path}`, formData);
  }

  /**
   * Build HttpParams from object or existing params
   */
  private buildParams(params?: HttpParams | Record<string, any>): HttpParams {
    if (!params) {
      return new HttpParams();
    }

    if (params instanceof HttpParams) {
      return params;
    }

    let httpParams = new HttpParams();
    Object.keys(params).forEach(key => {
      const value = params[key];
      if (value !== null && value !== undefined) {
        if (Array.isArray(value)) {
          value.forEach(item => {
            httpParams = httpParams.append(key, item.toString());
          });
        } else {
          httpParams = httpParams.append(key, value.toString());
        }
      }
    });

    return httpParams;
  }
}
