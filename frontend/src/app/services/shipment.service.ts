import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, catchError } from 'rxjs';
import { environment } from '../../environments/environment';
import {
  DashboardSummary,
  Shipment,
  ShipmentStatus,
  ShipmentTimeline
} from '../models/logistics.models';
import { handleApiError } from './api-error.util';

export interface ShipmentFilter {
  trackingNumber?: string;
  status?: ShipmentStatus | '';
  fromDate?: string;
  toDate?: string;
  overdueOnly?: boolean;
}

@Injectable({ providedIn: 'root' })
export class ShipmentService {
  private readonly baseUrl = `${environment.apiBaseUrl}/shipments`;

  constructor(private readonly http: HttpClient) {}

  getDashboard(): Observable<DashboardSummary> {
    return this.http.get<DashboardSummary>(`${this.baseUrl}/dashboard`).pipe(catchError(handleApiError));
  }

  getAll(filter?: ShipmentFilter): Observable<Shipment[]> {
    let params = new HttpParams();
    if (filter?.trackingNumber?.trim()) {
      params = params.set('trackingNumber', filter.trackingNumber.trim());
    }
    if (filter?.status) {
      params = params.set('status', filter.status);
    }
    if (filter?.fromDate) {
      params = params.set('fromDate', filter.fromDate);
    }
    if (filter?.toDate) {
      params = params.set('toDate', filter.toDate);
    }
    if (filter?.overdueOnly) {
      params = params.set('overdueOnly', 'true');
    }
    return this.http.get<Shipment[]>(this.baseUrl, { params }).pipe(catchError(handleApiError));
  }

  getById(id: number): Observable<Shipment> {
    return this.http.get<Shipment>(`${this.baseUrl}/${id}`).pipe(catchError(handleApiError));
  }

  getTimeline(trackingNumber: string): Observable<ShipmentTimeline> {
    return this.http
      .get<ShipmentTimeline>(`${this.baseUrl}/${encodeURIComponent(trackingNumber.trim())}/timeline`)
      .pipe(catchError(handleApiError));
  }

  create(shipment: Shipment): Observable<Shipment> {
    return this.http.post<Shipment>(this.baseUrl, shipment).pipe(catchError(handleApiError));
  }

  update(id: number, shipment: Shipment): Observable<Shipment> {
    return this.http.put<Shipment>(`${this.baseUrl}/${id}`, shipment).pipe(catchError(handleApiError));
  }

  assignDriver(id: number, driverId: number | null): Observable<Shipment> {
    return this.http
      .patch<Shipment>(`${this.baseUrl}/${id}/assign-driver`, { driverId })
      .pipe(catchError(handleApiError));
  }

  cancel(id: number): Observable<Shipment> {
    return this.http.patch<Shipment>(`${this.baseUrl}/${id}/cancel`, {}).pipe(catchError(handleApiError));
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`).pipe(catchError(handleApiError));
  }
}
