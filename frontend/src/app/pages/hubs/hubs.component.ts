import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { HubService } from '../../services/hub.service';
import { Hub } from '../../models/logistics.models';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog/confirm-dialog.component';
import { AlertBannerComponent } from '../../shared/alert-banner/alert-banner.component';
import { LoadingSpinnerComponent } from '../../shared/loading-spinner/loading-spinner.component';

@Component({
  selector: 'app-hubs',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    ConfirmDialogComponent,
    AlertBannerComponent,
    LoadingSpinnerComponent
  ],
  template: `
    <div class="page-header">
      <div>
        <h1 class="page-title">Delivery Hub Directory</h1>
        <p class="page-subtitle">Manage regional sorting centres, dispatch hubs, and transit stations</p>
      </div>
      <button class="btn btn-primary" (click)="openAddForm()">
        <i class="bi bi-building-add me-1"></i>Add Hub
      </button>
    </div>

    <app-alert-banner
      [errorMessage]="errorMessage"
      [successMessage]="successMessage"
      (clearError)="errorMessage = null"
      (clearSuccess)="successMessage = null">
    </app-alert-banner>

    <div class="row g-4">
      <div class="col-lg-4" *ngIf="showForm">
        <div class="app-card p-3">
          <div class="d-flex justify-content-between align-items-center mb-3">
            <h5 class="fw-bold mb-0">{{ editingId ? 'Edit Hub' : 'Register Hub' }}</h5>
            <button class="btn btn-sm btn-outline-secondary" (click)="closeForm()">Close</button>
          </div>

          <form [formGroup]="form" (ngSubmit)="onSubmit()">
            <div class="mb-3">
              <label class="form-label fw-semibold">Hub Code *</label>
              <input type="text" class="form-control" formControlName="hubCode" placeholder="e.g. HUB-DEL" />
              <div class="text-danger small mt-1" *ngIf="isInvalid('hubCode')">
                Hub code is required (3-30 alphanumeric/hyphen/underscore).
              </div>
            </div>

            <div class="mb-3">
              <label class="form-label fw-semibold">Hub Name *</label>
              <input type="text" class="form-control" formControlName="hubName" placeholder="e.g. Delhi Okhla Cargo Hub" />
              <div class="text-danger small mt-1" *ngIf="isInvalid('hubName')">
                Hub name is required (2-120 characters).
              </div>
            </div>

            <div class="mb-3">
              <label class="form-label fw-semibold">City *</label>
              <input type="text" class="form-control" formControlName="city" placeholder="e.g. New Delhi" />
              <div class="text-danger small mt-1" *ngIf="isInvalid('city')">
                City is required (2-80 characters).
              </div>
            </div>

            <div class="mb-3">
              <label class="form-label fw-semibold">Address *</label>
              <textarea class="form-control" rows="2" formControlName="address" placeholder="Street, industrial estate, pincode"></textarea>
              <div class="text-danger small mt-1" *ngIf="isInvalid('address')">
                Address is required (5-255 characters).
              </div>
            </div>

            <div class="mb-3">
              <label class="form-label fw-semibold">Contact Number *</label>
              <input type="text" class="form-control" formControlName="contactNumber" placeholder="e.g. 011-26384400" />
              <div class="text-danger small mt-1" *ngIf="isInvalid('contactNumber')">
                Valid contact number is required.
              </div>
            </div>

            <div class="d-grid">
              <button type="submit" class="btn btn-primary" [disabled]="saving">
                {{ saving ? 'Saving...' : (editingId ? 'Update Hub' : 'Save Hub') }}
              </button>
            </div>
          </form>
        </div>
      </div>

      <div [class]="showForm ? 'col-lg-8' : 'col-12'">
        <div class="app-card p-3">
          <div class="row g-2 mb-3 align-items-center">
            <div class="col-md-6">
              <div class="input-group">
                <span class="input-group-text bg-white"><i class="bi bi-search"></i></span>
                <input
                  type="text"
                  class="form-control"
                  placeholder="Search by hub code, name, or city..."
                  [(ngModel)]="searchTerm"
                  (keyup.enter)="loadHubs()" />
                <button class="btn btn-outline-primary" type="button" (click)="loadHubs()">Search</button>
              </div>
            </div>
            <div class="col-md-6 text-md-end text-muted small">
              Showing {{ hubs.length }} hub(s)
            </div>
          </div>

          <app-loading-spinner [loading]="loading"></app-loading-spinner>

          <div *ngIf="!loading" class="table-responsive">
            <table class="table table-hover mb-0">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Hub Name</th>
                  <th>City</th>
                  <th>Address</th>
                  <th>Contact</th>
                  <th class="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngIf="hubs.length === 0">
                  <td colspan="6" class="text-center text-muted py-4">No hubs found.</td>
                </tr>
                <tr *ngFor="let h of hubs">
                  <td class="fw-semibold">{{ h.hubCode }}</td>
                  <td>{{ h.hubName }}</td>
                  <td><span class="badge bg-light text-dark border">{{ h.city }}</span></td>
                  <td class="small">{{ h.address }}</td>
                  <td>{{ h.contactNumber }}</td>
                  <td class="text-end text-nowrap">
                    <button class="btn btn-sm btn-outline-secondary me-1" title="Details" (click)="selectedHub = h">
                      <i class="bi bi-eye"></i>
                    </button>
                    <button class="btn btn-sm btn-outline-primary me-1" title="Edit" (click)="openEditForm(h)">
                      <i class="bi bi-pencil"></i>
                    </button>
                    <button class="btn btn-sm btn-outline-danger" title="Delete" (click)="hubToDelete = h">
                      <i class="bi bi-trash"></i>
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>

    <div *ngIf="selectedHub" class="modal d-block" tabindex="-1" style="background: rgba(15, 23, 42, 0.5);">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content border-0 shadow">
          <div class="modal-header">
            <h5 class="modal-title fw-bold">Hub Details</h5>
            <button type="button" class="btn-close" (click)="selectedHub = null"></button>
          </div>
          <div class="modal-body">
            <dl class="row mb-0">
              <dt class="col-sm-4">Hub ID</dt><dd class="col-sm-8">{{ selectedHub.hubId }}</dd>
              <dt class="col-sm-4">Code</dt><dd class="col-sm-8 fw-semibold">{{ selectedHub.hubCode }}</dd>
              <dt class="col-sm-4">Name</dt><dd class="col-sm-8">{{ selectedHub.hubName }}</dd>
              <dt class="col-sm-4">City</dt><dd class="col-sm-8">{{ selectedHub.city }}</dd>
              <dt class="col-sm-4">Address</dt><dd class="col-sm-8">{{ selectedHub.address }}</dd>
              <dt class="col-sm-4">Contact</dt><dd class="col-sm-8">{{ selectedHub.contactNumber }}</dd>
            </dl>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary" (click)="selectedHub = null">Close</button>
          </div>
        </div>
      </div>
    </div>

    <app-confirm-dialog
      [visible]="!!hubToDelete"
      title="Delete Hub"
      [message]="'Delete hub ' + (hubToDelete?.hubName || '') + ' (' + (hubToDelete?.hubCode || '') + ')?'"
      confirmLabel="Delete"
      (confirmed)="confirmDelete()"
      (cancelled)="hubToDelete = null">
    </app-confirm-dialog>
  `
})
export class HubsComponent implements OnInit {
  hubs: Hub[] = [];
  searchTerm = '';
  loading = false;
  saving = false;
  showForm = false;
  editingId: number | null = null;
  selectedHub: Hub | null = null;
  hubToDelete: Hub | null = null;
  errorMessage: string | null = null;
  successMessage: string | null = null;

  form: FormGroup;

  constructor(private readonly fb: FormBuilder, private readonly hubService: HubService) {
    this.form = this.fb.group({
      hubCode: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(30), Validators.pattern(/^[A-Za-z0-9_-]+$/)]],
      hubName: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(120)]],
      city: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(80)]],
      address: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(255)]],
      contactNumber: ['', [Validators.required, Validators.pattern(/^[0-9+\-\s]{7,20}$/)]]
    });
  }

  ngOnInit(): void {
    this.loadHubs();
  }

  loadHubs(): void {
    this.loading = true;
    this.hubService.getAll(this.searchTerm).subscribe({
      next: (data) => {
        this.hubs = data;
        this.loading = false;
      },
      error: (err: Error) => {
        this.errorMessage = err.message;
        this.loading = false;
      }
    });
  }

  openAddForm(): void {
    this.editingId = null;
    this.form.reset();
    this.showForm = true;
  }

  openEditForm(hub: Hub): void {
    this.editingId = hub.hubId ?? null;
    this.form.patchValue(hub);
    this.showForm = true;
  }

  closeForm(): void {
    this.showForm = false;
    this.editingId = null;
  }

  isInvalid(controlName: string): boolean {
    const ctrl = this.form.get(controlName);
    return !!(ctrl && ctrl.invalid && (ctrl.dirty || ctrl.touched));
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving = true;
    this.errorMessage = null;
    this.successMessage = null;
    const payload: Hub = this.form.value;

    const req$ = this.editingId
      ? this.hubService.update(this.editingId, payload)
      : this.hubService.create(payload);

    req$.subscribe({
      next: (saved) => {
        this.saving = false;
        this.successMessage = `Hub ${saved.hubCode} saved successfully.`;
        this.closeForm();
        this.loadHubs();
      },
      error: (err: Error) => {
        this.saving = false;
        this.errorMessage = err.message;
      }
    });
  }

  confirmDelete(): void {
    if (!this.hubToDelete?.hubId) return;
    const target = this.hubToDelete;
    this.hubToDelete = null;
    this.hubService.delete(target.hubId!).subscribe({
      next: () => {
        this.successMessage = `Hub ${target.hubCode} deleted.`;
        this.loadHubs();
      },
      error: (err: Error) => {
        this.errorMessage = err.message;
      }
    });
  }
}
