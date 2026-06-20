import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { DashboardKPI, ConsumptionChartData, RecentAlert } from '../store/dashboard.actions';

@Injectable({
  providedIn: 'root'
})
export class DashboardService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/analytics`;
  private alertsApiUrl = `${environment.apiUrl}/alerts`;

  getDashboardKPIs(tenantId: string, period: string = '30d'): Observable<DashboardKPI> {
    const params = new HttpParams().set('period', period);
    return this.http.get<DashboardKPI>(`${this.apiUrl}/kpis/${tenantId}`, { params });
  }

  getConsumptionData(
    tenantId: string,
    from: Date,
    to: Date,
    granularity: 'hourly' | 'daily' | 'weekly' | 'monthly'
  ): Observable<ConsumptionChartData> {
    const params = new HttpParams()
      .set('tenantId', tenantId.toString())
      .set('from', from.toISOString())
      .set('to', to.toISOString())
      .set('granularity', granularity);
    
    return this.http.get<ConsumptionChartData>(`${this.apiUrl}/consumption`, { params });
  }

  getRecentAlerts(tenantId: string, limit: number = 10): Observable<RecentAlert[]> {
    const params = new HttpParams()
      .set('tenantId', tenantId.toString())
      .set('status', 'NEW')
      .set('limit', limit.toString())
      .set('sort', 'timestamp,desc');
    
    return this.http.get<RecentAlert[]>(`${this.alertsApiUrl}`, { params });
  }
}
