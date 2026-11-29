import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ShipmentService } from '../../services/shipment.service';
import { TrackingEventService } from '../../services/tracking-event.service';
import { HubService } from '../../services/hub.service';
import { DriverService } from '../../services/driver.service';
import {
  Driver,
  Hub,
  ShipmentStatus,
  ShipmentTimeline,
  TrackingEvent
} from '../../models/logistics.models';
import { StatusBadgeComponent } from '../../shared/status-badge/status-badge.component';
import { AlertBannerComponent } from '../../shared/alert-banner/alert-banner.component';
import { LoadingSpinnerComponent } from '../../shared/loading-spinner/loading-spinner.component';

@Component({
  selector: 'app-shipment-detail',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterLink,
    StatusBadgeComponent,
    AlertBannerComponent,
    LoadingSpinnerComponent
  ],
  template: `
    <div class="page-header">
      <div>
        <h1 class="page-title">Shipment Tracking Timeline</h1>
        <p class="page-subtitle">Inspect consignment details, record operational milestones, and view chronological event history</p>
      </div>
      <a routerLink="/shipments" class="btn btn-outline-secondary">
        <i class="bi bi-arrow-left me-1"></i>All Shipments
      </a>
    </div>

    <!-- Tracking Number Lookup Bar -->
    <div class="app-card p-3 mb-4">
      <form class="row g-2 align-items-center" (ngSubmit)="searchTracking()">
        <div class="col-md-8">
          <div class="input-group">
            <span class="input-group-text bg-white"><i class="bi bi-upc-scan"></i></span>
            <input
              type="text"
              class="form-control"
              placeholder="Enter Tracking Number (e.g. TRK-2026-0001)"
              [(ngModel)]="lookupNumber"
              name="lookupNumber" />
            <button class="btn btn-primary" type="submit">
              <i class="bi bi-search me-1"></i>Load Timeline
            </button>
          </div>
        </div>
        <div class="col-md-4 text-muted small">
          Enter any valid tracking number to inspect and update its milestones.
        </div>
      </form>
    </div>

    <app-alert-banner
      [errorMessage]="errorMessage"
      [successMessage]="successMessage"
      (clearError)="errorMessage = null"
      (clearSuccess)="successMessage = null">
    </app-alert-banner>

    <app-loading-spinner [loading]="loading"></app-loading-spinner>

    <div *ngIf="!loading && timeline" class="row g-4">
      <!-- Shipment Overview + Append Event -->
      <div class="col-lg-5">
        <div class="app-card p-3 mb-4">
          <div class="d-flex justify-content-between align-items-start mb-3">
            <div>
              <div class="text-muted small">Tracking Number</div>
              <h4 class="fw-bold text-primary mb-1">{{ timeline.shipment.trackingNumber }}</h4>
            </div>
            <div class="text-end">
              <app-status-badge [status]="timeline.shipment.shipmentStatus || 'CREATED'"></app-status-badge>
              <div *ngIf="timeline.shipment.overdue" class="mt-1">
                <span class="badge bg-danger">OVERDUE</span>
              </div>
            </div>
          </div>

          <dl class="row small mb-3">
            <dt class="col-sm-5 text-muted">Customer</dt>
            <dd class="col-sm-7 fw-semibold">{{ timeline.shipment.customerName }} ({{ timeline.shipment.customerCode }})</dd>

            <dt class="col-sm-5 text-muted">Origin Hub</dt>
            <dd class="col-sm-7">{{ timeline.shipment.originHubName }} ({{ timeline.shipment.originCity }})</dd>

            <dt class="col-sm-5 text-muted">Destination</dt>
            <dd class="col-sm-7">{{ timeline.shipment.destinationAddress }}, {{ timeline.shipment.destinationCity }}</dd>

            <dt class="col-sm-5 text-muted">Assigned Driver</dt>
            <dd class="col-sm-7">{{ timeline.shipment.driverName || 'Unassigned' }}</dd>

            <dt class="col-sm-5 text-muted">Created Date</dt>
            <dd class="col-sm-7">{{ timeline.shipment.createdDate }}</dd>

            <dt class="col-sm-5 text-muted">Expected Delivery</dt>
            <dd class="col-sm-7 fw-semibold" [class.text-danger]="timeline.shipment.overdue">
              {{ timeline.shipment.expectedDeliveryDate }}
            </dd>

            <dt class="col-sm-5 text-muted">Weight</dt>
            <dd class="col-sm-7">{{ timeline.shipment.weight | number: '1.2-2' }} kg</dd>
          </dl>

          <!-- Quick Driver Assignment -->
          <div class="border-top pt-3" *ngIf="timeline.shipment.shipmentStatus !== 'DELIVERED' && timeline.shipment.shipmentStatus !== 'CANCELLED'">
            <label class="form-label small fw-semibold">Quick Assign / Reassign Driver</label>
            <div class="input-group input-group-sm">
              <select class="form-select" [(ngModel)]="assignDriverId">
                <option [ngValue]="null">-- Unassigned --</option>
                <option *ngFor="let d of drivers" [ngValue]="d.driverId">
                  {{ d.driverCode }} — {{ d.fullName }} ({{ d.availabilityStatus }})
                </option>
              </select>
              <button class="btn btn-outline-primary" type="button" (click)="onAssignDriver()">Assign</button>
            </div>
          </div>
        </div>

        <!-- Append New Tracking Event Form -->
        <div class="app-card p-3">
          <h6 class="fw-bold text-dark mb-3">
            <i class="bi bi-plus-circle me-2 text-primary"></i>Record Tracking Event (Append-Only)
          </h6>

          <div
            *ngIf="timeline.shipment.shipmentStatus === 'DELIVERED' || timeline.shipment.shipmentStatus === 'CANCELLED'"
            class="alert alert-secondary small mb-0">
            Shipment is currently <strong>{{ timeline.shipment.shipmentStatus }}</strong>. New events cannot be appended; use explicit correction on an existing event if needed.
          </div>

          <form
            *ngIf="timeline.shipment.shipmentStatus !== 'DELIVERED' && timeline.shipment.shipmentStatus !== 'CANCELLED'"
            [formGroup]="eventForm"
            (ngSubmit)="onAddEvent()">
            <div class="mb-3">
              <label class="form-label fw-semibold">Event Status *</label>
              <select class="form-select" formControlName="eventStatus">
                <option *ngFor="let st of eventStatuses" [value]="st">{{ st }}</option>
              </select>
            </div>

            <div class="mb-3">
              <label class="form-label fw-semibold">Hub (Optional)</label>
              <select class="form-select" formControlName="hubId">
                <option [ngValue]="null">-- Transit / En Route --</option>
                <option *ngFor="let h of hubs" [ngValue]="h.hubId">
                  {{ h.hubCode }} — {{ h.hubName }} ({{ h.city }})
                </option>
              </select>
            </div>

            <div class="mb-3">
              <label class="form-label fw-semibold">Event Date &amp; Time *</label>
              <input type="datetime-local" class="form-control" formControlName="eventDateTime" />
            </div>

            <div class="mb-3">
              <label class="form-label fw-semibold">Remarks *</label>
              <textarea class="form-control" rows="2" formControlName="remarks" placeholder="Describe scan, hub arrival, handover, or delay reason"></textarea>
              <div class="text-danger small mt-1" *ngIf="isEventInvalid('remarks')">
                Remarks are required (3-500 characters).
              </div>
            </div>

            <div class="mb-3">
              <label class="form-label fw-semibold">Updated By *</label>
              <input type="text" class="form-control" formControlName="updatedBy" placeholder="e.g. Hub Operator BLR" />
              <div class="text-danger small mt-1" *ngIf="isEventInvalid('updatedBy')">
                Operator name/role is required.
              </div>
            </div>

            <div class="d-grid">
              <button type="submit" class="btn btn-primary" [disabled]="savingEvent">
                {{ savingEvent ? 'Recording...' : 'Append Tracking Event' }}
              </button>
            </div>
          </form>
        </div>
      </div>

      <!-- Chronological Timeline -->
      <div class="col-lg-7">
        <div class="app-card p-3 h-100">
          <div class="d-flex justify-content-between align-items-center mb-3">
            <h5 class="fw-bold mb-0">
              <i class="bi bi-clock-history me-2 text-primary"></i>Chronological Milestone History
            </h5>
            <span class="badge bg-light text-dark border">{{ timeline.events.length }} event(s)</span>
          </div>

          <div *ngIf="timeline.events.length === 0" class="text-center text-muted py-5">
            <i class="bi bi-hourglass-split fs-2 d-block mb-2"></i>
            No tracking events recorded yet for this shipment.
          </div>

          <div *ngIf="timeline.events.length > 0" class="timeline-wrapper mt-3">
            <div *ngFor="let ev of timeline.events" class="timeline-item">
              <div
                class="timeline-dot"
                [class.delivered]="ev.eventStatus === 'DELIVERED'"
                [class.delayed]="ev.eventStatus === 'DELAYED' || ev.eventStatus === 'CANCELLED'">
                <i class="bi bi-check"></i>
              </div>

              <div class="border rounded-3 p-3 bg-light">
                <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-1">
                  <app-status-badge [status]="ev.eventStatus"></app-status-badge>
                  <span class="text-muted small">{{ ev.eventDateTime | date: 'medium' }}</span>
                </div>

                <p class="mb-2 mt-2 text-dark">{{ ev.remarks }}</p>

                <div class="d-flex flex-wrap justify-content-between align-items-center small text-muted">
                  <div>
                    <span *ngIf="ev.hubName">
                      <i class="bi bi-building me-1"></i>{{ ev.hubCode }} — {{ ev.hubName }} ({{ ev.hubCity }})
                    </span>
                    <span *ngIf="!ev.hubName">
                      <i class="bi bi-truck me-1"></i>In Transit / Field Update
                    </span>
                    <span class="ms-3">
                      <i class="bi bi-person me-1"></i>{{ ev.updatedBy }}
                    </span>
                  </div>

                  <button class="btn btn-sm btn-link text-decoration-none p-0" (click)="openCorrectionModal(ev)">
                    <i class="bi bi-pencil-square me-1"></i>Correct Event
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Explicit Correction Modal -->
    <div *ngIf="correctingEvent" class="modal d-block" tabindex="-1" style="background: rgba(15, 23, 42, 0.55);">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content border-0 shadow-lg">
          <div class="modal-header">
            <h5 class="modal-title fw-bold">Explicit Event Correction (Event #{{ correctingEvent.eventId }})</h5>
            <button type="button" class="btn-close" (click)="correctingEvent = null"></button>
          </div>
          <form [formGroup]="correctionForm" (ngSubmit)="submitCorrection()">
            <div class="modal-body">
              <div class="alert alert-warning small">
                Tracking events are append-only by policy. Explicit corrections require descriptive audit remarks.
              </div>
              <div class="mb-3">
                <label class="form-label fw-semibold">Status *</label>
                <select class="form-select" formControlName="eventStatus">
                  <option *ngFor="let st of eventStatuses" [value]="st">{{ st }}</option>
                </select>
              </div>
              <div class="mb-3">
                <label class="form-label fw-semibold">Hub (Optional)</label>
                <select class="form-select" formControlName="hubId">
                  <option [ngValue]="null">-- Transit / En Route --</option>
                  <option *ngFor="let h of hubs" [ngValue]="h.hubId">{{ h.hubCode }} — {{ h.hubName }}</option>
                </select>
              </div>
              <div class="mb-3">
                <label class="form-label fw-semibold">Event Date &amp; Time *</label>
                <input type="datetime-local" class="form-control" formControlName="eventDateTime" />
              </div>
              <div class="mb-3">
                <label class="form-label fw-semibold">Correction Remarks (min 5 chars) *</label>
                <textarea class="form-control" rows="2" formControlName="remarks"></textarea>
                <div class="text-danger small mt-1" *ngIf="correctionForm.get('remarks')?.invalid && correctionForm.get('remarks')?.touched">
                  Descriptive correction remarks (at least 5 characters) are required.
                </div>
              </div>
              <div class="mb-2">
                <label class="form-label fw-semibold">Updated By *</label>
                <input type="text" class="form-control" formControlName="updatedBy" />
              </div>
            </div>
            <div class="modal-footer">
              <button type="button" class="btn btn-outline-secondary" (click)="correctingEvent = null">Cancel</button>
              <button type="submit" class="btn btn-primary">Save Correction</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  `
})
export class ShipmentDetailComponent implements OnInit {
  lookupNumber = '';
  timeline: ShipmentTimeline | null = null;
  hubs: Hub[] = [];
  drivers: Driver[] = [];
  assignDriverId: number | null = null;

  loading = false;
  savingEvent = false;
  correctingEvent: TrackingEvent | null = null;
  errorMessage: string | null = null;
  successMessage: string | null = null;

  readonly eventStatuses: ShipmentStatus[] = [
    'PICKED_UP',
    'IN_TRANSIT',
    'OUT_FOR_DELIVERY',
    'DELIVERED',
    'DELAYED'
  ];

  eventForm: FormGroup;
  correctionForm: FormGroup;

  constructor(
    private readonly fb: FormBuilder,
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly shipmentService: ShipmentService,
    private readonly trackingEventService: TrackingEventService,
    private readonly hubService: HubService,
    private readonly driverService: DriverService
  ) {
    this.eventForm = this.fb.group({
      eventStatus: ['PICKED_UP', Validators.required],
      hubId: [null],
      eventDateTime: [this.nowLocalInput(), Validators.required],
      remarks: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(500)]],
      updatedBy: ['Dispatch Coordinator', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]]
    });

    this.correctionForm = this.fb.group({
      eventStatus: ['IN_TRANSIT', Validators.required],
      hubId: [null],
      eventDateTime: ['', Validators.required],
      remarks: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(500)]],
      updatedBy: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]]
    });
  }

  ngOnInit(): void {
    this.hubService.getAll().subscribe({ next: (d) => (this.hubs = d) });
    this.driverService.getAll().subscribe({ next: (d) => (this.drivers = d) });

    this.route.paramMap.subscribe((params) => {
      const trk = params.get('trackingNumber');
      if (trk) {
        this.lookupNumber = trk;
        this.loadTimeline(trk);
      }
    });
  }

  searchTracking(): void {
    const trimmed = this.lookupNumber.trim();
    if (!trimmed) return;
    this.router.navigate(['/tracking', trimmed]);
  }

  loadTimeline(trackingNumber: string): void {
    this.loading = true;
    this.errorMessage = null;
    this.shipmentService.getTimeline(trackingNumber).subscribe({
      next: (data) => {
        this.timeline = data;
        this.assignDriverId = data.shipment.driverId ?? null;
        this.loading = false;
      },
      error: (err: Error) => {
        this.timeline = null;
        this.errorMessage = err.message;
        this.loading = false;
      }
    });
  }

  onAssignDriver(): void {
    if (!this.timeline?.shipment.shipmentId) return;
    this.errorMessage = null;
    this.successMessage = null;
    this.shipmentService.assignDriver(this.timeline.shipment.shipmentId, this.assignDriverId).subscribe({
      next: (updated) => {
        this.successMessage = updated.driverName
          ? `Assigned driver ${updated.driverName}.`
          : 'Driver unassigned.';
        this.loadTimeline(updated.trackingNumber);
      },
      error: (err: Error) => {
        this.errorMessage = err.message;
      }
    });
  }

  isEventInvalid(controlName: string): boolean {
    const ctrl = this.eventForm.get(controlName);
    return !!(ctrl && ctrl.invalid && (ctrl.dirty || ctrl.touched));
  }

  onAddEvent(): void {
    if (!this.timeline?.shipment.shipmentId) return;
    if (this.eventForm.invalid) {
      this.eventForm.markAllAsTouched();
      return;
    }

    this.savingEvent = true;
    this.errorMessage = null;
    this.successMessage = null;
    const val = this.eventForm.value;

    const payload: TrackingEvent = {
      shipmentId: this.timeline.shipment.shipmentId,
      eventStatus: val.eventStatus,
      hubId: val.hubId,
      eventDateTime: val.eventDateTime,
      remarks: val.remarks,
      updatedBy: val.updatedBy
    };

    this.trackingEventService.create(payload).subscribe({
      next: () => {
        this.savingEvent = false;
        this.successMessage = 'Tracking event recorded and shipment status synchronized.';
        this.eventForm.patchValue({
          eventDateTime: this.nowLocalInput(),
          remarks: ''
        });
        this.loadTimeline(this.timeline!.shipment.trackingNumber);
      },
      error: (err: Error) => {
        this.savingEvent = false;
        this.errorMessage = err.message;
      }
    });
  }

  openCorrectionModal(ev: TrackingEvent): void {
    this.correctingEvent = ev;
    this.correctionForm.patchValue({
      eventStatus: ev.eventStatus,
      hubId: ev.hubId ?? null,
      eventDateTime: (ev.eventDateTime || '').slice(0, 16),
      remarks: ev.remarks,
      updatedBy: ev.updatedBy
    });
  }

  submitCorrection(): void {
    if (!this.correctingEvent?.eventId || !this.timeline) return;
    if (this.correctionForm.invalid) {
      this.correctionForm.markAllAsTouched();
      return;
    }

    const targetId = this.correctingEvent.eventId;
    this.trackingEventService.update(targetId, this.correctionForm.value).subscribe({
      next: () => {
        this.correctingEvent = null;
        this.successMessage = 'Tracking event corrected and shipment status synchronized.';
        this.loadTimeline(this.timeline!.shipment.trackingNumber);
      },
      error: (err: Error) => {
        this.errorMessage = err.message;
      }
    });
  }

  private nowLocalInput(): string {
    const now = new Date();
    const offsetMs = now.getTimezoneOffset() * 60000;
    return new Date(now.getTime() - offsetMs).toISOString().slice(0, 16);
  }
}
