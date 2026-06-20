import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import {
  Alert,
  AlertRule,
  AlertsResponse,
  AlertRulesResponse,
  RecommendationsResponse,
  AlertsFilters,
} from '../store/alerts.actions';

@Injectable({
  providedIn: 'root',
})
export class AlertsService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/alerts`;

  /**
   * Get alerts with pagination and filters
   */
  getAlerts(
    pagination: { page: number; size: number },
    filters?: AlertsFilters
  ): Observable<AlertsResponse> {
    let params = new HttpParams()
      .set('page', pagination.page.toString())
      .set('size', pagination.size.toString());

    if (filters?.tenantId) {
      params = params.set('tenantId', filters.tenantId.toString());
    }
    if (filters?.sensorId) {
      params = params.set('sensorId', filters.sensorId);
    }
    if (filters?.severity) {
      params = params.set('severity', filters.severity);
    }
    if (filters?.status) {
      params = params.set('status', filters.status);
    }
    if (filters?.from) {
      params = params.set('from', filters.from);
    }
    if (filters?.to) {
      params = params.set('to', filters.to);
    }

    return this.http.get<AlertsResponse>(this.apiUrl, { params });
  }

  /**
   * Get alert by ID
   */
  getAlertById(id: string): Observable<Alert> {
    return this.http.get<Alert>(`${this.apiUrl}/${id}`);
  }

  /**
   * Acknowledge alert
   */
  acknowledgeAlert(id: string): Observable<Alert> {
    return this.http.put<Alert>(`${this.apiUrl}/${id}/acknowledge`, {});
  }

  /**
   * Resolve alert
   */
  resolveAlert(id: string): Observable<Alert> {
    return this.http.put<Alert>(`${this.apiUrl}/${id}/resolve`, {});
  }

  /**
   * Dismiss alert
   */
  dismissAlert(id: string): Observable<Alert> {
    return this.http.put<Alert>(`${this.apiUrl}/${id}/dismiss`, {});
  }

  /**
   * Get alert rules with pagination
   */
  getAlertRules(
    pagination: { page: number; size: number },
    tenantId: string
  ): Observable<AlertRulesResponse> {
    const params = new HttpParams()
      .set('page', pagination.page.toString())
      .set('size', pagination.size.toString())
      .set('tenantId', tenantId.toString());

    return this.http.get<AlertRulesResponse>(`${this.apiUrl}/rules`, { params });
  }

  /**
   * Create alert rule
   */
  createAlertRule(rule: Partial<AlertRule>): Observable<AlertRule> {
    return this.http.post<AlertRule>(`${this.apiUrl}/rules`, rule);
  }

  /**
   * Update alert rule
   */
  updateAlertRule(id: string, rule: Partial<AlertRule>): Observable<AlertRule> {
    return this.http.put<AlertRule>(`${this.apiUrl}/rules/${id}`, rule);
  }

  /**
   * Delete alert rule
   */
  deleteAlertRule(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/rules/${id}`);
  }

  /**
   * Get recommendations
   */
  getRecommendations(
    tenantId: string,
    priority?: string,
    status?: string
  ): Observable<RecommendationsResponse> {
    let params = new HttpParams().set('tenantId', tenantId.toString());

    if (priority) {
      params = params.set('priority', priority);
    }
    if (status) {
      params = params.set('status', status);
    }

    return this.http.get<RecommendationsResponse>(`${this.apiUrl}/recommendations/${tenantId}`, {
      params,
    });
  }
}
