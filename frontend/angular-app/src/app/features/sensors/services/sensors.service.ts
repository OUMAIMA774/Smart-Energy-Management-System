import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { Sensor, SensorsResponse, PaginationParams, SensorFilters } from '../store/sensors.actions';

@Injectable({
  providedIn: 'root',
})
export class SensorsService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/auth/sensors`;

  getSensors(pagination: PaginationParams, filters?: SensorFilters): Observable<SensorsResponse> {
    let params = new HttpParams()
      .set('page', pagination.page.toString())
      .set('size', pagination.size.toString());

    if (pagination.sort) {
      const sortParam = `${pagination.sort},${pagination.direction || 'asc'}`;
      params = params.set('sort', sortParam);
    }

    if (filters) {
      if (filters.search) {
        params = params.set('search', filters.search);
      }
      if (filters.type) {
        params = params.set('type', filters.type);
      }
      if (filters.status) {
        params = params.set('status', filters.status);
      }
      if (filters.tenantId) {
        params = params.set('tenantId', filters.tenantId);
      }
    }

    return this.http.get<SensorsResponse>(this.apiUrl, { params });
  }

  getSensor(id: string): Observable<Sensor> {
    return this.http.get<Sensor>(`${this.apiUrl}/${id}`);
  }

  createSensor(sensor: Partial<Sensor>): Observable<Sensor> {
    return this.http.post<Sensor>(this.apiUrl, sensor);
  }

  updateSensor(id: string, sensor: Partial<Sensor>): Observable<Sensor> {
    return this.http.put<Sensor>(`${this.apiUrl}/${id}`, sensor);
  }

  deleteSensor(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  getSensorsByTenant(tenantId: string): Observable<Sensor[]> {
    return this.http.get<Sensor[]>(`${environment.apiUrl}/auth/tenants/${tenantId}/sensors`);
  }
}
