import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-alert-banner',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div *ngIf="errorMessage" class="alert alert-danger alert-dismissible fade show d-flex align-items-center" role="alert">
      <i class="bi bi-exclamation-triangle-fill me-2 fs-5"></i>
      <div class="flex-grow-1">{{ errorMessage }}</div>
      <button type="button" class="btn-close" aria-label="Close" (click)="clearError.emit()"></button>
    </div>

    <div *ngIf="successMessage" class="alert alert-success alert-dismissible fade show d-flex align-items-center" role="alert">
      <i class="bi bi-check-circle-fill me-2 fs-5"></i>
      <div class="flex-grow-1">{{ successMessage }}</div>
      <button type="button" class="btn-close" aria-label="Close" (click)="clearSuccess.emit()"></button>
    </div>
  `
})
export class AlertBannerComponent {
  @Input() errorMessage: string | null = null;
  @Input() successMessage: string | null = null;
  @Output() clearError = new EventEmitter<void>();
  @Output() clearSuccess = new EventEmitter<void>();
}
