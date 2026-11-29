import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, catchError } from 'rxjs';
import { environment } from '../../environments/environment';
import { Driver, DriverAvailabilityStatus } from '../models/logistics.models';
import { handleApiError } from './api-error.util';

@Injectable({ providedIn: 'root' })
export class DriverService {
  private readonly baseUrl = `${environment.apiBaseUrl}/drivers`;

  constructor(private readonly http: HttpClient) {}

  getAll(search?: string, status?: DriverAvailabilityStatus | ''): Observable<Driver[]> {
    let params = new HttpParams();
    if (search && search.trim()) {
      params = params.set('search', search.trim());
    }
    if (status) {
      params = params.set('status', status);
    }
    return this.http.get<Driver[]>(this.baseUrl, { params }).pipe(catchError(handleApiError));
  }

  getById(id: number): Observable<Driver> {
    return this.http.get<Driver>(`${this.baseUrl}/${id}`).pipe(catchError(handleApiError));
  }

  create(driver: Driver): Observable<Driver> {
    return this.http.post<Driver>(this.baseUrl, driver).pipe(catchError(handleApiError));
  }

  update(id: number, driver: Driver): Observable<Driver> {
    return this.http.put<Driver>(`${this.baseUrl}/${id}`, driver).pipe(catchError(handleApiError));
  }

  deactivate(id: number): Observable<Driver> {
    return this.http.patch<Driver>(`${this.baseUrl}/${id}/deactivate`, {}).pipe(catchError(handleApiError));
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`).pipe(catchError(handleApiError));
  }
}
