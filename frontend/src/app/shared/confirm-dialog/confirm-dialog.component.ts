import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div *ngIf="visible" class="modal d-block" tabindex="-1" style="background: rgba(15, 23, 42, 0.55);">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content border-0 shadow-lg">
          <div class="modal-header border-bottom-0 pb-1">
            <h5 class="modal-title fw-bold text-dark">
              <i class="bi bi-exclamation-octagon text-danger me-2"></i>{{ title }}
            </h5>
            <button type="button" class="btn-close" aria-label="Close" (click)="cancelled.emit()"></button>
          </div>
          <div class="modal-body text-secondary">
            {{ message }}
          </div>
          <div class="modal-footer border-top-0 pt-1">
            <button type="button" class="btn btn-outline-secondary" (click)="cancelled.emit()">
              Cancel
            </button>
            <button type="button" class="btn" [ngClass]="confirmBtnClass" (click)="confirmed.emit()">
              {{ confirmLabel }}
            </button>
          </div>
        </div>
      </div>
    </div>
  `
})
export class ConfirmDialogComponent {
  @Input() visible = false;
  @Input() title = 'Confirm Action';
  @Input() message = 'Are you sure you want to proceed?';
  @Input() confirmLabel = 'Confirm';
  @Input() confirmBtnClass = 'btn-danger';

  @Output() confirmed = new EventEmitter<void>();
  @Output() cancelled = new EventEmitter<void>();
}
