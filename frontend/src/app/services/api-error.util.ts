import { HttpErrorResponse } from '@angular/common/http';
import { throwError } from 'rxjs';
import { ApiErrorResponse } from '../models/logistics.models';

export function extractErrorMessage(err: HttpErrorResponse): string {
  if (err.error && typeof err.error === 'object') {
    const body = err.error as ApiErrorResponse;
    if (body.fieldErrors) {
      const details = Object.entries(body.fieldErrors)
        .map(([field, msg]) => `${field}: ${msg}`)
        .join(' | ');
      if (details) {
        return `${body.message || 'Validation failed'} (${details})`;
      }
    }
    if (body.message) {
      return body.message;
    }
  }
  if (err.status === 0) {
    return 'Unable to reach the Spring Boot backend server at http://localhost:8080.';
  }
  return err.message || 'An unexpected server error occurred.';
}

export function handleApiError(err: HttpErrorResponse) {
  return throwError(() => new Error(extractErrorMessage(err)));
}
