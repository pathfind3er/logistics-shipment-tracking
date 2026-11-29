import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-loading-spinner',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div *ngIf="loading" class="text-center py-5">
      <div class="spinner-border text-primary" role="status">
        <span class="visually-hidden">Loading...</span>
      </div>
      <p class="text-muted small mt-2 mb-0">{{ label }}</p>
    </div>
  `
})
export class LoadingSpinnerComponent {
  @Input() loading = false;
  @Input() label = 'Loading data from server...';
}
