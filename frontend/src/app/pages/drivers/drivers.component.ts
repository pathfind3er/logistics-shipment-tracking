import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { DriverService } from '../../services/driver.service';
import { Driver, DriverAvailabilityStatus } from '../../models/logistics.models';
import { StatusBadgeComponent } from '../../shared/status-badge/status-badge.component';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog/confirm-dialog.component';
import { AlertBannerComponent } from '../../shared/alert-banner/alert-banner.component';
import { LoadingSpinnerComponent } from '../../shared/loading-spinner/loading-spinner.component';

@Component({
  selector: 'app-drivers',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    StatusBadgeComponent,
    ConfirmDialogComponent,
    AlertBannerComponent,
    LoadingSpinnerComponent
  ],
  template: `
    <div class="page-header">
      <div>
        <h1 class="page-title">Driver Fleet Master</h1>
        <p class="page-subtitle">Manage fleet drivers, licence credentials, and dispatch availability</p>
      </div>
      <button class="btn btn-primary" (click)="openAddForm()">
        <i class="bi bi-person-plus me-1"></i>Add Driver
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
            <h5 class="fw-bold mb-0">{{ editingId ? 'Edit Driver' : 'Register Driver' }}</h5>
            <button class="btn btn-sm btn-outline-secondary" (click)="closeForm()">Close</button>
          </div>

          <form [formGroup]="form" (ngSubmit)="onSubmit()">
            <div class="mb-3">
              <label class="form-label fw-semibold">Driver Code *</label>
              <input type="text" class="form-control" formControlName="driverCode" placeholder="e.g. DRV-2005" />
              <div class="text-danger small mt-1" *ngIf="isInvalid('driverCode')">
                Driver code is required (3-30 alphanumeric/hyphen/underscore).
              </div>
            </div>

            <div class="mb-3">
              <label class="form-label fw-semibold">Full Name *</label>
              <input type="text" class="form-control" formControlName="fullName" placeholder="e.g. Manoj Verma" />
              <div class="text-danger small mt-1" *ngIf="isInvalid('fullName')">
                Full name is required (2-120 characters).
              </div>
            </div>

            <div class="mb-3">
              <label class="form-label fw-semibold">Phone *</label>
              <input type="text" class="form-control" formControlName="phone" placeholder="e.g. 9790055667" />
              <div class="text-danger small mt-1" *ngIf="isInvalid('phone')">
                Valid phone number is required.
              </div>
            </div>

            <div class="mb-3">
              <label class="form-label fw-semibold">Licence Number *</label>
              <input type="text" class="form-control" formControlName="licenceNumber" placeholder="e.g. TN09-20210077889" />
              <div class="text-danger small mt-1" *ngIf="isInvalid('licenceNumber')">
                Licence number is required (5-50 characters).
              </div>
            </div>

            <div class="mb-3">
              <label class="form-label fw-semibold">Availability Status *</label>
              <select class="form-select" formControlName="availabilityStatus">
                <option *ngFor="let st of statuses" [value]="st">{{ st }}</option>
              </select>
            </div>

            <div class="d-grid">
              <button type="submit" class="btn btn-primary" [disabled]="saving">
                {{ saving ? 'Saving...' : (editingId ? 'Update Driver' : 'Save Driver') }}
              </button>
            </div>
          </form>
        </div>
      </div>

      <div [class]="showForm ? 'col-lg-8' : 'col-12'">
        <div class="app-card p-3">
          <div class="row g-2 mb-3 align-items-center">
            <div class="col-md-5">
              <div class="input-group">
                <span class="input-group-text bg-white"><i class="bi bi-search"></i></span>
                <input
                  type="text"
                  class="form-control"
                  placeholder="Search code, name, or licence..."
                  [(ngModel)]="searchTerm"
                  (keyup.enter)="loadDrivers()" />
                <button class="btn btn-outline-primary" type="button" (click)="loadDrivers()">Search</button>
              </div>
            </div>
            <div class="col-md-4">
              <select class="form-select" [(ngModel)]="statusFilter" (change)="loadDrivers()">
                <option value="">All Availability Statuses</option>
                <option *ngFor="let st of statuses" [value]="st">{{ st }}</option>
              </select>
            </div>
            <div class="col-md-3 text-md-end text-muted small">
              {{ drivers.length }} driver(s)
            </div>
          </div>

          <app-loading-spinner [loading]="loading"></app-loading-spinner>

          <div *ngIf="!loading" class="table-responsive">
            <table class="table table-hover mb-0">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Full Name</th>
                  <th>Phone</th>
                  <th>Licence #</th>
                  <th>Availability</th>
                  <th class="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngIf="drivers.length === 0">
                  <td colspan="6" class="text-center text-muted py-4">No drivers found.</td>
                </tr>
                <tr *ngFor="let d of drivers">
                  <td class="fw-semibold">{{ d.driverCode }}</td>
                  <td>{{ d.fullName }}</td>
                  <td>{{ d.phone }}</td>
                  <td>{{ d.licenceNumber }}</td>
                  <td><app-status-badge [status]="d.availabilityStatus"></app-status-badge></td>
                  <td class="text-end text-nowrap">
                    <button class="btn btn-sm btn-outline-secondary me-1" title="Details" (click)="selectedDriver = d">
                      <i class="bi bi-eye"></i>
                    </button>
                    <button class="btn btn-sm btn-outline-primary me-1" title="Edit" (click)="openEditForm(d)">
                      <i class="bi bi-pencil"></i>
                    </button>
                    <button
                      *ngIf="d.availabilityStatus !== 'INACTIVE'"
                      class="btn btn-sm btn-outline-warning me-1"
                      title="Deactivate"
                      (click)="deactivateDriver(d)">
                      <i class="bi bi-person-slash"></i>
                    </button>
                    <button class="btn btn-sm btn-outline-danger" title="Delete" (click)="driverToDelete = d">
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

    <div *ngIf="selectedDriver" class="modal d-block" tabindex="-1" style="background: rgba(15, 23, 42, 0.5);">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content border-0 shadow">
          <div class="modal-header">
            <h5 class="modal-title fw-bold">Driver Details</h5>
            <button type="button" class="btn-close" (click)="selectedDriver = null"></button>
          </div>
          <div class="modal-body">
            <dl class="row mb-0">
              <dt class="col-sm-4">Driver ID</dt><dd class="col-sm-8">{{ selectedDriver.driverId }}</dd>
              <dt class="col-sm-4">Code</dt><dd class="col-sm-8 fw-semibold">{{ selectedDriver.driverCode }}</dd>
              <dt class="col-sm-4">Name</dt><dd class="col-sm-8">{{ selectedDriver.fullName }}</dd>
              <dt class="col-sm-4">Phone</dt><dd class="col-sm-8">{{ selectedDriver.phone }}</dd>
              <dt class="col-sm-4">Licence #</dt><dd class="col-sm-8">{{ selectedDriver.licenceNumber }}</dd>
              <dt class="col-sm-4">Status</dt><dd class="col-sm-8"><app-status-badge [status]="selectedDriver.availabilityStatus"></app-status-badge></dd>
            </dl>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary" (click)="selectedDriver = null">Close</button>
          </div>
        </div>
      </div>
    </div>

    <app-confirm-dialog
      [visible]="!!driverToDelete"
      title="Delete Driver"
      [message]="'Delete driver ' + (driverToDelete?.fullName || '') + ' (' + (driverToDelete?.driverCode || '') + ')?'"
      confirmLabel="Delete"
      (confirmed)="confirmDelete()"
      (cancelled)="driverToDelete = null">
    </app-confirm-dialog>
  `
})
export class DriversComponent implements OnInit {
  drivers: Driver[] = [];
  searchTerm = '';
  statusFilter: DriverAvailabilityStatus | '' = '';
  loading = false;
  saving = false;
  showForm = false;
  editingId: number | null = null;
  selectedDriver: Driver | null = null;
  driverToDelete: Driver | null = null;
  errorMessage: string | null = null;
  successMessage: string | null = null;

  readonly statuses: DriverAvailabilityStatus[] = ['AVAILABLE', 'ON_DUTY', 'ON_LEAVE', 'INACTIVE'];
  form: FormGroup;

  constructor(private readonly fb: FormBuilder, private readonly driverService: DriverService) {
    this.form = this.fb.group({
      driverCode: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(30), Validators.pattern(/^[A-Za-z0-9_-]+$/)]],
      fullName: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(120)]],
      phone: ['', [Validators.required, Validators.pattern(/^[0-9+\-\s]{7,20}$/)]],
      licenceNumber: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(50)]],
      availabilityStatus: ['AVAILABLE', Validators.required]
    });
  }

  ngOnInit(): void {
    this.loadDrivers();
  }

  loadDrivers(): void {
    this.loading = true;
    this.driverService.getAll(this.searchTerm, this.statusFilter).subscribe({
      next: (data) => {
        this.drivers = data;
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
    this.form.reset({ availabilityStatus: 'AVAILABLE' });
    this.showForm = true;
  }

  openEditForm(driver: Driver): void {
    this.editingId = driver.driverId ?? null;
    this.form.patchValue(driver);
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
    const payload: Driver = this.form.value;

    const req$ = this.editingId
      ? this.driverService.update(this.editingId, payload)
      : this.driverService.create(payload);

    req$.subscribe({
      next: (saved) => {
        this.saving = false;
        this.successMessage = `Driver ${saved.driverCode} saved successfully.`;
        this.closeForm();
        this.loadDrivers();
      },
      error: (err: Error) => {
        this.saving = false;
        this.errorMessage = err.message;
      }
    });
  }

  deactivateDriver(driver: Driver): void {
    if (!driver.driverId) return;
    this.driverService.deactivate(driver.driverId).subscribe({
      next: (updated) => {
        this.successMessage = `Driver ${updated.fullName} marked INACTIVE.`;
        this.loadDrivers();
      },
      error: (err: Error) => {
        this.errorMessage = err.message;
      }
    });
  }

  confirmDelete(): void {
    if (!this.driverToDelete?.driverId) return;
    const target = this.driverToDelete;
    this.driverToDelete = null;
    this.driverService.delete(target.driverId!).subscribe({
      next: () => {
        this.successMessage = `Driver ${target.driverCode} deleted.`;
        this.loadDrivers();
      },
      error: (err: Error) => {
        this.errorMessage = err.message;
      }
    });
  }
}
