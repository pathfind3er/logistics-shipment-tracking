import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, catchError } from 'rxjs';
import { environment } from '../../environments/environment';
import { Hub } from '../models/logistics.models';
import { handleApiError } from './api-error.util';

@Injectable({ providedIn: 'root' })
export class HubService {
  private readonly baseUrl = `${environment.apiBaseUrl}/hubs`;

  constructor(private readonly http: HttpClient) {}

  getAll(search?: string): Observable<Hub[]> {
    let params = new HttpParams();
    if (search && search.trim()) {
      params = params.set('search', search.trim());
    }
    return this.http.get<Hub[]>(this.baseUrl, { params }).pipe(catchError(handleApiError));
  }

  getById(id: number): Observable<Hub> {
    return this.http.get<Hub>(`${this.baseUrl}/${id}`).pipe(catchError(handleApiError));
  }

  create(hub: Hub): Observable<Hub> {
    return this.http.post<Hub>(this.baseUrl, hub).pipe(catchError(handleApiError));
  }

  update(id: number, hub: Hub): Observable<Hub> {
    return this.http.put<Hub>(`${this.baseUrl}/${id}`, hub).pipe(catchError(handleApiError));
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`).pipe(catchError(handleApiError));
  }
}
