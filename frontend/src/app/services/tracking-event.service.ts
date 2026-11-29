import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, catchError } from 'rxjs';
import { environment } from '../../environments/environment';
import { TrackingEvent } from '../models/logistics.models';
import { handleApiError } from './api-error.util';

@Injectable({ providedIn: 'root' })
export class TrackingEventService {
  private readonly baseUrl = `${environment.apiBaseUrl}/tracking-events`;

  constructor(private readonly http: HttpClient) {}

  getAll(shipmentId?: number, trackingNumber?: string): Observable<TrackingEvent[]> {
    let params = new HttpParams();
    if (shipmentId != null) {
      params = params.set('shipmentId', shipmentId.toString());
    }
    if (trackingNumber && trackingNumber.trim()) {
      params = params.set('trackingNumber', trackingNumber.trim());
    }
    return this.http.get<TrackingEvent[]>(this.baseUrl, { params }).pipe(catchError(handleApiError));
  }

  getById(id: number): Observable<TrackingEvent> {
    return this.http.get<TrackingEvent>(`${this.baseUrl}/${id}`).pipe(catchError(handleApiError));
  }

  create(event: TrackingEvent): Observable<TrackingEvent> {
    return this.http.post<TrackingEvent>(this.baseUrl, event).pipe(catchError(handleApiError));
  }

  update(id: number, event: Partial<TrackingEvent>): Observable<TrackingEvent> {
    return this.http.put<TrackingEvent>(`${this.baseUrl}/${id}`, event).pipe(catchError(handleApiError));
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`).pipe(catchError(handleApiError));
  }
}
