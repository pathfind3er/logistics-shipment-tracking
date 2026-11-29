import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-status-badge',
  standalone: true,
  imports: [CommonModule],
  template: `
    <span class="badge rounded-pill px-2 py-1" [ngClass]="badgeClass">
      <i *ngIf="iconClass" class="bi me-1" [ngClass]="iconClass"></i>
      {{ formattedLabel }}
    </span>
  `
})
export class StatusBadgeComponent {
  @Input({ required: true }) status: string = '';

  get formattedLabel(): string {
    return (this.status || '').replace(/_/g, ' ');
  }

  get badgeClass(): string {
    switch (this.status) {
      case 'DELIVERED':
      case 'AVAILABLE':
        return 'bg-success-subtle text-success border border-success-subtle';
      case 'OUT_FOR_DELIVERY':
        return 'bg-info-subtle text-info-emphasis border border-info-subtle';
      case 'IN_TRANSIT':
      case 'ON_DUTY':
      case 'CORPORATE':
        return 'bg-primary-subtle text-primary border border-primary-subtle';
      case 'PICKED_UP':
      case 'ECOMMERCE':
        return 'bg-indigo-subtle bg-primary-subtle text-primary-emphasis border border-primary-subtle';
      case 'CREATED':
      case 'INDIVIDUAL':
        return 'bg-secondary-subtle text-secondary-emphasis border border-secondary-subtle';
      case 'DELAYED':
      case 'ON_LEAVE':
      case 'WHOLESALE':
        return 'bg-warning-subtle text-warning-emphasis border border-warning-subtle';
      case 'CANCELLED':
      case 'INACTIVE':
        return 'bg-danger-subtle text-danger border border-danger-subtle';
      default:
        return 'bg-light text-dark border';
    }
  }

  get iconClass(): string {
    switch (this.status) {
      case 'DELIVERED':
        return 'bi-check-circle-fill';
      case 'DELAYED':
        return 'bi-exclamation-triangle-fill';
      case 'CANCELLED':
        return 'bi-x-circle-fill';
      case 'OUT_FOR_DELIVERY':
        return 'bi-truck';
      case 'IN_TRANSIT':
        return 'bi-arrow-left-right';
      case 'PICKED_UP':
        return 'bi-box-arrow-up';
      case 'AVAILABLE':
        return 'bi-check2';
      default:
        return '';
    }
  }
}
