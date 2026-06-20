import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import {
  ConsumptionResponse,
  TrendResponse,
  ComparisonResponse,
  KPIData,
  AnalyticsFilters,
} from '../store/analytics.actions';

@Injectable({
  providedIn: 'root',
})
export class AnalyticsService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/analytics`;

  getConsumptionData(filters: AnalyticsFilters): Observable<ConsumptionResponse> {
    let params = new HttpParams();

    if (filters.tenantId) {
      params = params.set('tenantId', filters.tenantId);
    }
    if (filters.sensorId) {
      params = params.set('sensorId', filters.sensorId);
    }
    if (filters.from) {
      params = params.set('from', filters.from);
    }
    if (filters.to) {
      params = params.set('to', filters.to);
    }
    if (filters.granularity) {
      params = params.set('granularity', filters.granularity);
    }

    return this.http.get<ConsumptionResponse>(`${this.apiUrl}/consumption`, { params });
  }

  getTrends(
    tenantId: string,
    period: '7d' | '30d' | '90d',
    sensorId?: string
  ): Observable<TrendResponse> {
    let params = new HttpParams().set('period', period);

    if (sensorId) {
      params = params.set('sensorId', sensorId);
    }

    return this.http.get<TrendResponse>(`${this.apiUrl}/trends/${tenantId}`, { params });
  }

  getComparison(
    sensorIds: string[],
    from: string,
    to: string
  ): Observable<ComparisonResponse> {
    const params = new HttpParams()
      .set('sensorIds', sensorIds.join(','))
      .set('from', from)
      .set('to', to);

    return this.http.get<ComparisonResponse>(`${this.apiUrl}/comparison`, { params });
  }

  getKPIs(tenantId: string, sensorId?: string, period?: string): Observable<KPIData> {
    let params = new HttpParams();

    if (sensorId) {
      params = params.set('sensorId', sensorId);
    }
    if (period) {
      params = params.set('period', period);
    }

    return this.http.get<KPIData>(`${this.apiUrl}/kpis/${tenantId}`, { params });
  }
}
