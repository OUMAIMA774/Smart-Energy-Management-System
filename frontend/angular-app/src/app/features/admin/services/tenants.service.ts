import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import {
  Tenant,
  TenantsResponse,
  CreateTenantRequest,
  UpdateTenantRequest,
  PaginationParams,
} from '../store/admin.actions';

@Injectable({
  providedIn: 'root',
})
export class TenantsService {
  private apiUrl = `${environment.apiUrl}/auth/tenants`;

  constructor(private http: HttpClient) {}

  getTenants(pagination: PaginationParams): Observable<TenantsResponse> {
    const params = new HttpParams()
      .set('page', pagination.page.toString())
      .set('size', pagination.size.toString());

    return this.http.get<TenantsResponse>(this.apiUrl, { params });
  }

  getTenantById(id: string): Observable<Tenant> {
    return this.http.get<Tenant>(`${this.apiUrl}/${id}`);
  }

  createTenant(tenant: CreateTenantRequest): Observable<Tenant> {
    return this.http.post<Tenant>(this.apiUrl, tenant);
  }

  updateTenant(id: string, tenant: UpdateTenantRequest): Observable<Tenant> {
    return this.http.put<Tenant>(`${this.apiUrl}/${id}`, tenant);
  }

  deleteTenant(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
