import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  AbstractControl,
  FormBuilder,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  ValidationErrors,
  Validators
} from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ShipmentService } from '../../services/shipment.service';
import { CustomerService } from '../../services/customer.service';
import { DriverService } from '../../services/driver.service';
import { HubService } from '../../services/hub.service';
import {
  Customer,
  Driver,
  Hub,
  Shipment,
  ShipmentStatus
} from '../../models/logistics.models';
import { StatusBadgeComponent } from '../../shared/status-badge/status-badge.component';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog/confirm-dialog.component';
import { AlertBannerComponent } from '../../shared/alert-banner/alert-banner.component';
import { LoadingSpinnerComponent } from '../../shared/loading-spinner/loading-spinner.component';

function expectedDateAfterCreatedValidator(group: AbstractControl): ValidationErrors | null {
  const created = group.get('createdDate')?.value;
  const expected = group.get('expectedDeliveryDate')?.value;
  if (created && expected && expected < created) {
    return { dateOrderInvalid: true };
  }
  return null;
}

@Component({
  selector: 'app-shipments',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterLink,
    StatusBadgeComponent,
    ConfirmDialogComponent,
    AlertBannerComponent,
    LoadingSpinnerComponent
  ],
  template: `
    <div class="page-header">
      <div>
        <h1 class="page-title">Shipments &amp; Dispatch</h1>
        <p class="page-subtitle">Register consignments, assign fleet drivers, filter by status/date, and monitor delivery timelines</p>
      </div>
      <button class="btn btn-primary" (click)="openCreateForm()">
        <i class="bi bi-plus-circle me-1"></i>New Shipment
      </button>
    </div>

    <app-alert-banner
      [errorMessage]="errorMessage"
      [successMessage]="successMessage"
      (clearError)="errorMessage = null"
      (clearSuccess)="successMessage = null">
    </app-alert-banner>

    <!-- Create / Edit Shipment Form -->
    <div class="app-card p-3 mb-4" *ngIf="showForm">
      <div class="d-flex justify-content-between align-items-center mb-3">
        <h5 class="fw-bold mb-0">
          <i class="bi bi-box-seam me-2 text-primary"></i>
          {{ editingId ? 'Edit Shipment' : 'Register New Shipment' }}
        </h5>
        <button class="btn btn-sm btn-outline-secondary" (click)="closeForm()">Close</button>
      </div>

      <form [formGroup]="form" (ngSubmit)="onSubmit()">
        <div class="row g-3">
          <div class="col-md-4">
            <label class="form-label fw-semibold">Tracking Number *</label>
            <input type="text" class="form-control" formControlName="trackingNumber" placeholder="e.g. TRK-2026-0006" />
            <div class="text-danger small mt-1" *ngIf="isInvalid('trackingNumber')">
              Tracking number is required (5-40 alphanumeric/hyphen/underscore).
            </div>
          </div>

          <div class="col-md-4">
            <label class="form-label fw-semibold">Customer *</label>
            <select class="form-select" formControlName="customerId">
              <option [ngValue]="null">-- Select Customer --</option>
              <option *ngFor="let c of customers" [ngValue]="c.customerId">
                {{ c.customerCode }} — {{ c.name }}
              </option>
            </select>
            <div class="text-danger small mt-1" *ngIf="isInvalid('customerId')">
              Customer selection is required.
            </div>
          </div>

          <div class="col-md-4">
            <label class="form-label fw-semibold">Origin Hub *</label>
            <select class="form-select" formControlName="originHubId">
              <option [ngValue]="null">-- Select Origin Hub --</option>
              <option *ngFor="let h of hubs" [ngValue]="h.hubId">
                {{ h.hubCode }} — {{ h.hubName }} ({{ h.city }})
              </option>
            </select>
            <div class="text-danger small mt-1" *ngIf="isInvalid('originHubId')">
              Origin hub selection is required.
            </div>
          </div>

          <div class="col-md-4">
            <label class="form-label fw-semibold">Assign Driver (Optional)</label>
            <select class="form-select" formControlName="driverId">
              <option [ngValue]="null">-- Unassigned --</option>
              <option *ngFor="let d of drivers" [ngValue]="d.driverId">
                {{ d.driverCode }} — {{ d.fullName }} ({{ d.availabilityStatus }})
              </option>
            </select>
          </div>

          <div class="col-md-4">
            <label class="form-label fw-semibold">Destination City *</label>
            <input type="text" class="form-control" formControlName="destinationCity" placeholder="e.g. Bengaluru" />
            <div class="text-danger small mt-1" *ngIf="isInvalid('destinationCity')">
              Destination city is required (2-80 characters).
            </div>
          </div>

          <div class="col-md-4">
            <label class="form-label fw-semibold">Weight (kg) *</label>
            <input type="number" step="0.01" class="form-control" formControlName="weight" placeholder="e.g. 12.50" />
            <div class="text-danger small mt-1" *ngIf="isInvalid('weight')">
              Weight must be a positive number (0.01 - 99999.99 kg).
            </div>
          </div>

          <div class="col-md-6">
            <label class="form-label fw-semibold">Destination Address *</label>
            <input type="text" class="form-control" formControlName="destinationAddress" placeholder="Full street address, building, landmark" />
            <div class="text-danger small mt-1" *ngIf="isInvalid('destinationAddress')">
              Destination address is required (5-255 characters).
            </div>
          </div>

          <div class="col-md-3">
            <label class="form-label fw-semibold">Created Date *</label>
            <input type="date" class="form-control" formControlName="createdDate" />
            <div class="text-danger small mt-1" *ngIf="isInvalid('createdDate')">
              Created date is required.
            </div>
          </div>

          <div class="col-md-3">
            <label class="form-label fw-semibold">Expected Delivery Date *</label>
            <input type="date" class="form-control" formControlName="expectedDeliveryDate" />
            <div class="text-danger small mt-1" *ngIf="isInvalid('expectedDeliveryDate')">
              Expected delivery date is required.
            </div>
            <div class="text-danger small mt-1" *ngIf="form.hasError('dateOrderInvalid') && form.get('expectedDeliveryDate')?.touched">
              Expected delivery date cannot be before created date.
            </div>
          </div>
        </div>

        <div class="mt-3 d-flex justify-content-end gap-2">
          <button type="button" class="btn btn-outline-secondary" (click)="closeForm()">Cancel</button>
          <button type="submit" class="btn btn-primary" [disabled]="saving">
            {{ saving ? 'Saving...' : (editingId ? 'Update Shipment' : 'Create Shipment') }}
          </button>
        </div>
      </form>
    </div>

    <!-- Search and Filters -->
    <div class="app-card p-3 mb-4">
      <div class="row g-2 align-items-end">
        <div class="col-md-3">
          <label class="form-label small fw-semibold text-muted">Search Tracking # / City / Customer</label>
          <input
            type="text"
            class="form-control"
            placeholder="e.g. TRK-2026-0001"
            [(ngModel)]="filterTracking"
            (keyup.enter)="loadShipments()" />
        </div>
        <div class="col-md-2">
          <label class="form-label small fw-semibold text-muted">Status</label>
          <select class="form-select" [(ngModel)]="filterStatus" (change)="loadShipments()">
            <option value="">All Statuses</option>
            <option *ngFor="let st of allStatuses" [value]="st">{{ st }}</option>
          </select>
        </div>
        <div class="col-md-2">
          <label class="form-label small fw-semibold text-muted">Expected From</label>
          <input type="date" class="form-control" [(ngModel)]="filterFromDate" />
        </div>
        <div class="col-md-2">
          <label class="form-label small fw-semibold text-muted">Expected To</label>
          <input type="date" class="form-control" [(ngModel)]="filterToDate" />
        </div>
        <div class="col-md-3 d-flex gap-2 align-items-center">
          <div class="form-check me-2">
            <input class="form-check-input" type="checkbox" id="overdueOnlyChk" [(ngModel)]="filterOverdueOnly" (change)="loadShipments()" />
            <label class="form-check-label small fw-semibold text-danger" for="overdueOnlyChk">
              Overdue Only
            </label>
          </div>
          <button class="btn btn-primary btn-sm" (click)="loadShipments()">
            <i class="bi bi-funnel me-1"></i>Apply
          </button>
          <button class="btn btn-outline-secondary btn-sm" (click)="resetFilters()">Reset</button>
        </div>
      </div>
    </div>

    <!-- Shipments Table -->
    <div class="app-card p-3">
      <app-loading-spinner [loading]="loading"></app-loading-spinner>

      <div *ngIf="!loading" class="table-responsive">
        <table class="table table-hover mb-0">
          <thead>
            <tr>
              <th>Tracking #</th>
              <th>Customer</th>
              <th>Origin Hub</th>
              <th>Destination</th>
              <th>Driver</th>
              <th>Expected Date</th>
              <th>Weight</th>
              <th>Status</th>
              <th class="text-end">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngIf="shipments.length === 0">
              <td colspan="9" class="text-center text-muted py-4">No shipments match the selected criteria.</td>
            </tr>
            <tr *ngFor="let s of shipments" [class.table-danger]="s.overdue">
              <td class="fw-semibold">
                <a [routerLink]="['/tracking', s.trackingNumber]" class="text-decoration-none">
                  {{ s.trackingNumber }}
                </a>
                <span *ngIf="s.overdue" class="badge bg-danger ms-1">OVERDUE</span>
              </td>
              <td>{{ s.customerName }}</td>
              <td>{{ s.originHubCode }} ({{ s.originCity }})</td>
              <td>
                <div class="fw-medium">{{ s.destinationCity }}</div>
                <div class="text-muted small text-truncate" style="max-width: 180px;">{{ s.destinationAddress }}</div>
              </td>
              <td>
                <span *ngIf="s.driverName" class="text-dark">{{ s.driverName }}</span>
                <span *ngIf="!s.driverName" class="text-muted fst-italic">Unassigned</span>
              </td>
              <td>{{ s.expectedDeliveryDate }}</td>
              <td>{{ s.weight | number: '1.2-2' }} kg</td>
              <td><app-status-badge [status]="s.shipmentStatus || 'CREATED'"></app-status-badge></td>
              <td class="text-end text-nowrap">
                <a [routerLink]="['/tracking', s.trackingNumber]" class="btn btn-sm btn-outline-info text-dark me-1" title="Timeline &amp; Events">
                  <i class="bi bi-clock-history"></i>
                </a>
                <button class="btn btn-sm btn-outline-secondary me-1" title="Assign Driver" (click)="openAssignModal(s)">
                  <i class="bi bi-person-check"></i>
                </button>
                <button class="btn btn-sm btn-outline-primary me-1" title="Edit" (click)="openEditForm(s)">
                  <i class="bi bi-pencil"></i>
                </button>
                <button
                  *ngIf="s.shipmentStatus !== 'DELIVERED' && s.shipmentStatus !== 'CANCELLED'"
                  class="btn btn-sm btn-outline-warning me-1"
                  title="Cancel Shipment"
                  (click)="shipmentToCancel = s">
                  <i class="bi bi-slash-circle"></i>
                </button>
                <button class="btn btn-sm btn-outline-danger" title="Delete Shipment" (click)="shipmentToDelete = s">
                  <i class="bi bi-trash"></i>
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Assign Driver Modal -->
    <div *ngIf="assignTarget" class="modal d-block" tabindex="-1" style="background: rgba(15, 23, 42, 0.5);">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content border-0 shadow">
          <div class="modal-header">
            <h5 class="modal-title fw-bold">Assign Driver — {{ assignTarget.trackingNumber }}</h5>
            <button type="button" class="btn-close" (click)="assignTarget = null"></button>
          </div>
          <div class="modal-body">
            <label class="form-label fw-semibold">Select Driver</label>
            <select class="form-select" [(ngModel)]="selectedDriverId">
              <option [ngValue]="null">-- Unassigned --</option>
              <option *ngFor="let d of drivers" [ngValue]="d.driverId">
                {{ d.driverCode }} — {{ d.fullName }} ({{ d.availabilityStatus }})
              </option>
            </select>
          </div>
          <div class="modal-footer">
            <button class="btn btn-outline-secondary" (click)="assignTarget = null">Cancel</button>
            <button class="btn btn-primary" (click)="confirmAssignDriver()">Save Assignment</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Cancel Shipment Confirm -->
    <app-confirm-dialog
      [visible]="!!shipmentToCancel"
      title="Cancel Shipment"
      [message]="'Mark shipment ' + (shipmentToCancel?.trackingNumber || '') + ' as CANCELLED?'"
      confirmLabel="Cancel Shipment"
      confirmBtnClass="btn-warning"
      (confirmed)="confirmCancel()"
      (cancelled)="shipmentToCancel = null">
    </app-confirm-dialog>

    <!-- Delete Shipment Confirm -->
    <app-confirm-dialog
      [visible]="!!shipmentToDelete"
      title="Delete Shipment"
      [message]="'Delete shipment ' + (shipmentToDelete?.trackingNumber || '') + '? Shipments with tracking history cannot be deleted.'"
      confirmLabel="Delete"
      (confirmed)="confirmDelete()"
      (cancelled)="shipmentToDelete = null">
    </app-confirm-dialog>
  `
})
export class ShipmentsComponent implements OnInit {
  shipments: Shipment[] = [];
  customers: Customer[] = [];
  drivers: Driver[] = [];
  hubs: Hub[] = [];

  filterTracking = '';
  filterStatus: ShipmentStatus | '' = '';
  filterFromDate = '';
  filterToDate = '';
  filterOverdueOnly = false;

  loading = false;
  saving = false;
  showForm = false;
  editingId: number | null = null;

  assignTarget: Shipment | null = null;
  selectedDriverId: number | null = null;
  shipmentToCancel: Shipment | null = null;
  shipmentToDelete: Shipment | null = null;

  errorMessage: string | null = null;
  successMessage: string | null = null;

  readonly allStatuses: ShipmentStatus[] = [
    'CREATED',
    'PICKED_UP',
    'IN_TRANSIT',
    'OUT_FOR_DELIVERY',
    'DELIVERED',
    'DELAYED',
    'CANCELLED'
  ];

  form: FormGroup;

  constructor(
    private readonly fb: FormBuilder,
    private readonly route: ActivatedRoute,
    private readonly shipmentService: ShipmentService,
    private readonly customerService: CustomerService,
    private readonly driverService: DriverService,
    private readonly hubService: HubService
  ) {
    const today = new Date().toISOString().slice(0, 10);
    this.form = this.fb.group(
      {
        trackingNumber: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(40), Validators.pattern(/^[A-Za-z0-9_-]+$/)]],
        customerId: [null, Validators.required],
        driverId: [null],
        originHubId: [null, Validators.required],
        destinationAddress: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(255)]],
        destinationCity: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(80)]],
        createdDate: [today, Validators.required],
        expectedDeliveryDate: [today, Validators.required],
        weight: [1.0, [Validators.required, Validators.min(0.01), Validators.max(99999.99)]]
      },
      { validators: expectedDateAfterCreatedValidator }
    );
  }

  ngOnInit(): void {
    this.route.queryParamMap.subscribe((params) => {
      this.filterOverdueOnly = params.get('overdue') === 'true';
      this.loadMasterLookups();
      this.loadShipments();
    });
  }

  loadMasterLookups(): void {
    this.customerService.getAll().subscribe({ next: (d) => (this.customers = d) });
    this.driverService.getAll().subscribe({ next: (d) => (this.drivers = d) });
    this.hubService.getAll().subscribe({ next: (d) => (this.hubs = d) });
  }

  loadShipments(): void {
    this.loading = true;
    this.shipmentService
      .getAll({
        trackingNumber: this.filterTracking,
        status: this.filterStatus,
        fromDate: this.filterFromDate,
        toDate: this.filterToDate,
        overdueOnly: this.filterOverdueOnly
      })
      .subscribe({
        next: (data) => {
          this.shipments = data;
          this.loading = false;
        },
        error: (err: Error) => {
          this.errorMessage = err.message;
          this.loading = false;
        }
      });
  }

  resetFilters(): void {
    this.filterTracking = '';
    this.filterStatus = '';
    this.filterFromDate = '';
    this.filterToDate = '';
    this.filterOverdueOnly = false;
    this.loadShipments();
  }

  openCreateForm(): void {
    const today = new Date().toISOString().slice(0, 10);
    this.editingId = null;
    this.form.reset({
      createdDate: today,
      expectedDeliveryDate: today,
      weight: 5.0,
      driverId: null,
      customerId: null,
      originHubId: null
    });
    this.showForm = true;
  }

  openEditForm(shipment: Shipment): void {
    this.editingId = shipment.shipmentId ?? null;
    this.form.patchValue({
      trackingNumber: shipment.trackingNumber,
      customerId: shipment.customerId,
      driverId: shipment.driverId ?? null,
      originHubId: shipment.originHubId,
      destinationAddress: shipment.destinationAddress,
      destinationCity: shipment.destinationCity,
      createdDate: shipment.createdDate,
      expectedDeliveryDate: shipment.expectedDeliveryDate,
      weight: shipment.weight
    });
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
    const payload: Shipment = this.form.value;

    const req$ = this.editingId
      ? this.shipmentService.update(this.editingId, payload)
      : this.shipmentService.create(payload);

    req$.subscribe({
      next: (saved) => {
        this.saving = false;
        this.successMessage = `Shipment ${saved.trackingNumber} saved successfully.`;
        this.closeForm();
        this.loadShipments();
      },
      error: (err: Error) => {
        this.saving = false;
        this.errorMessage = err.message;
      }
    });
  }

  openAssignModal(shipment: Shipment): void {
    this.assignTarget = shipment;
    this.selectedDriverId = shipment.driverId ?? null;
  }

  confirmAssignDriver(): void {
    if (!this.assignTarget?.shipmentId) return;
    const target = this.assignTarget;
    this.assignTarget = null;
    this.shipmentService.assignDriver(target.shipmentId!, this.selectedDriverId).subscribe({
      next: (updated) => {
        this.successMessage = updated.driverName
          ? `Assigned ${updated.driverName} to ${updated.trackingNumber}.`
          : `Unassigned driver from ${updated.trackingNumber}.`;
        this.loadShipments();
      },
      error: (err: Error) => {
        this.errorMessage = err.message;
      }
    });
  }

  confirmCancel(): void {
    if (!this.shipmentToCancel?.shipmentId) return;
    const target = this.shipmentToCancel;
    this.shipmentToCancel = null;
    this.shipmentService.cancel(target.shipmentId!).subscribe({
      next: (updated) => {
        this.successMessage = `Shipment ${updated.trackingNumber} cancelled.`;
        this.loadShipments();
      },
      error: (err: Error) => {
        this.errorMessage = err.message;
      }
    });
  }

  confirmDelete(): void {
    if (!this.shipmentToDelete?.shipmentId) return;
    const target = this.shipmentToDelete;
    this.shipmentToDelete = null;
    this.shipmentService.delete(target.shipmentId!).subscribe({
      next: () => {
        this.successMessage = `Shipment ${target.trackingNumber} deleted.`;
        this.loadShipments();
      },
      error: (err: Error) => {
        this.errorMessage = err.message;
      }
    });
  }
}
