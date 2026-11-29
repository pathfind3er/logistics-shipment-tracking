import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ShipmentService } from '../../services/shipment.service';
import { DashboardSummary } from '../../models/logistics.models';
import { StatusBadgeComponent } from '../../shared/status-badge/status-badge.component';
import { AlertBannerComponent } from '../../shared/alert-banner/alert-banner.component';
import { LoadingSpinnerComponent } from '../../shared/loading-spinner/loading-spinner.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, StatusBadgeComponent, AlertBannerComponent, LoadingSpinnerComponent],
  template: `
    <div class="page-header">
      <div>
        <h1 class="page-title">Logistics Operations Dashboard</h1>
        <p class="page-subtitle">Real-time consignment metrics, status distribution, and overdue delivery alerts</p>
      </div>
      <div class="d-flex gap-2">
        <a routerLink="/shipments" class="btn btn-primary">
          <i class="bi bi-plus-circle me-1"></i>Register Shipment
        </a>
        <button class="btn btn-outline-secondary" (click)="loadDashboard()">
          <i class="bi bi-arrow-clockwise me-1"></i>Refresh
        </button>
      </div>
    </div>

    <app-alert-banner [errorMessage]="errorMessage" (clearError)="errorMessage = null"></app-alert-banner>
    <app-loading-spinner [loading]="loading"></app-loading-spinner>

    <ng-container *ngIf="!loading && summary">
      <!-- KPI Row -->
      <div class="row g-3 mb-4">
        <div class="col-6 col-md-4 col-xl-2">
          <div class="app-card p-3 kpi-card h-100">
            <div class="text-muted small fw-semibold">Total Shipments</div>
            <div class="fs-3 fw-bold text-dark mt-1">{{ summary.totalShipments }}</div>
          </div>
        </div>
        <div class="col-6 col-md-4 col-xl-2">
          <div class="app-card p-3 kpi-card h-100" style="border-left-color: #dc2626;">
            <div class="text-danger small fw-semibold">Overdue Shipments</div>
            <div class="fs-3 fw-bold text-danger mt-1">{{ summary.overdueCount }}</div>
          </div>
        </div>
        <div class="col-6 col-md-4 col-xl-2">
          <div class="app-card p-3 kpi-card h-100" style="border-left-color: #16a34a;">
            <div class="text-success small fw-semibold">Delivered</div>
            <div class="fs-3 fw-bold text-success mt-1">{{ summary.statusCounts['DELIVERED'] || 0 }}</div>
          </div>
        </div>
        <div class="col-6 col-md-4 col-xl-2">
          <div class="app-card p-3 kpi-card h-100" style="border-left-color: #0ea5e9;">
            <div class="text-muted small fw-semibold">Available Drivers</div>
            <div class="fs-3 fw-bold text-dark mt-1">
              {{ summary.availableDrivers }} <span class="fs-6 text-muted fw-normal">/ {{ summary.totalDrivers }}</span>
            </div>
          </div>
        </div>
        <div class="col-6 col-md-4 col-xl-2">
          <div class="app-card p-3 kpi-card h-100" style="border-left-color: #6366f1;">
            <div class="text-muted small fw-semibold">Delivery Hubs</div>
            <div class="fs-3 fw-bold text-dark mt-1">{{ summary.totalHubs }}</div>
          </div>
        </div>
        <div class="col-6 col-md-4 col-xl-2">
          <div class="app-card p-3 kpi-card h-100" style="border-left-color: #f59e0b;">
            <div class="text-muted small fw-semibold">Customers</div>
            <div class="fs-3 fw-bold text-dark mt-1">{{ summary.totalCustomers }}</div>
          </div>
        </div>
      </div>

      <!-- Status Distribution -->
      <div class="app-card p-3 mb-4">
        <h6 class="fw-bold text-dark mb-3">
          <i class="bi bi-bar-chart-line me-2 text-primary"></i>Shipment Status Breakdown
        </h6>
        <div class="row g-2">
          <div class="col-6 col-sm-4 col-lg" *ngFor="let status of statusKeys">
            <div class="border rounded-3 p-2 bg-light text-center">
              <app-status-badge [status]="status"></app-status-badge>
              <div class="fs-4 fw-bold mt-2">{{ summary.statusCounts[status] || 0 }}</div>
            </div>
          </div>
        </div>
      </div>

      <!-- Overdue Shipments Table -->
      <div class="app-card p-3 mb-4">
        <div class="d-flex justify-content-between align-items-center mb-3">
          <h6 class="fw-bold text-danger mb-0">
            <i class="bi bi-exclamation-triangle-fill me-2"></i>Overdue Shipments (Past Expected Delivery Date)
          </h6>
          <a routerLink="/shipments" [queryParams]="{ overdue: 'true' }" class="btn btn-sm btn-outline-danger">
            View All Overdue
          </a>
        </div>

        <div *ngIf="summary.overdueShipments.length === 0" class="text-muted small py-3 text-center">
          <i class="bi bi-check-circle text-success me-1"></i>No overdue shipments at this time.
        </div>

        <div *ngIf="summary.overdueShipments.length > 0" class="table-responsive">
          <table class="table table-hover mb-0">
            <thead>
              <tr>
                <th>Tracking #</th>
                <th>Customer</th>
                <th>Destination</th>
                <th>Driver</th>
                <th>Expected Date</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let s of summary.overdueShipments" class="table-danger">
                <td class="fw-semibold">{{ s.trackingNumber }}</td>
                <td>{{ s.customerName }}</td>
                <td>{{ s.destinationCity }}</td>
                <td>{{ s.driverName || 'Unassigned' }}</td>
                <td class="fw-semibold text-danger">{{ s.expectedDeliveryDate }}</td>
                <td><app-status-badge [status]="s.shipmentStatus || 'CREATED'"></app-status-badge></td>
                <td>
                  <a [routerLink]="['/tracking', s.trackingNumber]" class="btn btn-sm btn-outline-dark">
                    <i class="bi bi-clock-history me-1"></i>Timeline
                  </a>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Recent Shipments -->
      <div class="app-card p-3">
        <div class="d-flex justify-content-between align-items-center mb-3">
          <h6 class="fw-bold text-dark mb-0">
            <i class="bi bi-box-seam me-2 text-primary"></i>Recent Shipments
          </h6>
          <a routerLink="/shipments" class="btn btn-sm btn-outline-primary">Manage Shipments</a>
        </div>

        <div *ngIf="summary.recentShipments.length === 0" class="text-muted small py-3 text-center">
          No shipments registered yet.
        </div>

        <div *ngIf="summary.recentShipments.length > 0" class="table-responsive">
          <table class="table table-hover mb-0">
            <thead>
              <tr>
                <th>Tracking #</th>
                <th>Customer</th>
                <th>Origin Hub</th>
                <th>Destination</th>
                <th>Driver</th>
                <th>Expected Date</th>
                <th>Status</th>
                <th>Timeline</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let s of summary.recentShipments">
                <td class="fw-semibold">
                  {{ s.trackingNumber }}
                  <span *ngIf="s.overdue" class="badge bg-danger ms-1">OVERDUE</span>
                </td>
                <td>{{ s.customerName }}</td>
                <td>{{ s.originHubCode }} ({{ s.originCity }})</td>
                <td>{{ s.destinationCity }}</td>
                <td>{{ s.driverName || 'Unassigned' }}</td>
                <td>{{ s.expectedDeliveryDate }}</td>
                <td><app-status-badge [status]="s.shipmentStatus || 'CREATED'"></app-status-badge></td>
                <td>
                  <a [routerLink]="['/tracking', s.trackingNumber]" class="btn btn-sm btn-outline-primary">
                    Track
                  </a>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </ng-container>
  `
})
export class DashboardComponent implements OnInit {
  summary: DashboardSummary | null = null;
  loading = false;
  errorMessage: string | null = null;

  readonly statusKeys = [
    'CREATED',
    'PICKED_UP',
    'IN_TRANSIT',
    'OUT_FOR_DELIVERY',
    'DELIVERED',
    'DELAYED',
    'CANCELLED'
  ];

  constructor(private readonly shipmentService: ShipmentService) {}

  ngOnInit(): void {
    this.loadDashboard();
  }

  loadDashboard(): void {
    this.loading = true;
    this.errorMessage = null;
    this.shipmentService.getDashboard().subscribe({
      next: (data) => {
        this.summary = data;
        this.loading = false;
      },
      error: (err: Error) => {
        this.errorMessage = err.message;
        this.loading = false;
      }
    });
  }
}
