import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { CustomerService } from '../../services/customer.service';
import { Customer, CustomerType } from '../../models/logistics.models';
import { StatusBadgeComponent } from '../../shared/status-badge/status-badge.component';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog/confirm-dialog.component';
import { AlertBannerComponent } from '../../shared/alert-banner/alert-banner.component';
import { LoadingSpinnerComponent } from '../../shared/loading-spinner/loading-spinner.component';

@Component({
  selector: 'app-customers',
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
        <h1 class="page-title">Customer Master</h1>
        <p class="page-subtitle">Manage shippers, corporate accounts, and retail consignors</p>
      </div>
      <button class="btn btn-primary" (click)="openAddForm()">
        <i class="bi bi-person-plus me-1"></i>Add Customer
      </button>
    </div>

    <app-alert-banner
      [errorMessage]="errorMessage"
      [successMessage]="successMessage"
      (clearError)="errorMessage = null"
      (clearSuccess)="successMessage = null">
    </app-alert-banner>

    <div class="row g-4">
      <!-- Form Panel -->
      <div class="col-lg-4" *ngIf="showForm">
        <div class="app-card p-3">
          <div class="d-flex justify-content-between align-items-center mb-3">
            <h5 class="fw-bold mb-0">{{ editingId ? 'Edit Customer' : 'Register Customer' }}</h5>
            <button class="btn btn-sm btn-outline-secondary" (click)="closeForm()">Close</button>
          </div>

          <form [formGroup]="form" (ngSubmit)="onSubmit()">
            <div class="mb-3">
              <label class="form-label fw-semibold">Customer Code *</label>
              <input type="text" class="form-control" formControlName="customerCode" placeholder="e.g. CUST-1005" />
              <div class="text-danger small mt-1" *ngIf="isInvalid('customerCode')">
                Code is required (3-30 alphanumeric, hyphen, underscore characters).
              </div>
            </div>

            <div class="mb-3">
              <label class="form-label fw-semibold">Full Name / Company *</label>
              <input type="text" class="form-control" formControlName="name" placeholder="e.g. Meridian Traders" />
              <div class="text-danger small mt-1" *ngIf="isInvalid('name')">
                Name is required (2-120 characters).
              </div>
            </div>

            <div class="mb-3">
              <label class="form-label fw-semibold">Phone *</label>
              <input type="text" class="form-control" formControlName="phone" placeholder="e.g. 9840055667" />
              <div class="text-danger small mt-1" *ngIf="isInvalid('phone')">
                Valid phone number (7-20 digits/symbols) is required.
              </div>
            </div>

            <div class="mb-3">
              <label class="form-label fw-semibold">Email *</label>
              <input type="email" class="form-control" formControlName="email" placeholder="ops@company.example.com" />
              <div class="text-danger small mt-1" *ngIf="isInvalid('email')">
                A valid email address is required.
              </div>
            </div>

            <div class="mb-3">
              <label class="form-label fw-semibold">Customer Type *</label>
              <select class="form-select" formControlName="customerType">
                <option *ngFor="let t of customerTypes" [value]="t">{{ t }}</option>
              </select>
            </div>

            <div class="d-grid gap-2">
              <button type="submit" class="btn btn-primary" [disabled]="saving">
                {{ saving ? 'Saving...' : (editingId ? 'Update Customer' : 'Save Customer') }}
              </button>
            </div>
          </form>
        </div>
      </div>

      <!-- Table Panel -->
      <div [class]="showForm ? 'col-lg-8' : 'col-12'">
        <div class="app-card p-3">
          <div class="row g-2 mb-3 align-items-center">
            <div class="col-md-6">
              <div class="input-group">
                <span class="input-group-text bg-white"><i class="bi bi-search"></i></span>
                <input
                  type="text"
                  class="form-control"
                  placeholder="Search by code, name, email, or phone..."
                  [(ngModel)]="searchTerm"
                  (keyup.enter)="loadCustomers()" />
                <button class="btn btn-outline-primary" type="button" (click)="loadCustomers()">Search</button>
              </div>
            </div>
            <div class="col-md-6 text-md-end text-muted small">
              Showing {{ customers.length }} customer(s)
            </div>
          </div>

          <app-loading-spinner [loading]="loading"></app-loading-spinner>

          <div *ngIf="!loading" class="table-responsive">
            <table class="table table-hover mb-0">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Name</th>
                  <th>Phone</th>
                  <th>Email</th>
                  <th>Type</th>
                  <th class="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngIf="customers.length === 0">
                  <td colspan="6" class="text-center text-muted py-4">No customers found.</td>
                </tr>
                <tr *ngFor="let c of customers">
                  <td class="fw-semibold">{{ c.customerCode }}</td>
                  <td>{{ c.name }}</td>
                  <td>{{ c.phone }}</td>
                  <td>{{ c.email }}</td>
                  <td><app-status-badge [status]="c.customerType"></app-status-badge></td>
                  <td class="text-end text-nowrap">
                    <button class="btn btn-sm btn-outline-secondary me-1" title="View Details" (click)="selectedCustomer = c">
                      <i class="bi bi-eye"></i>
                    </button>
                    <button class="btn btn-sm btn-outline-primary me-1" title="Edit" (click)="openEditForm(c)">
                      <i class="bi bi-pencil"></i>
                    </button>
                    <button class="btn btn-sm btn-outline-danger" title="Delete" (click)="promptDelete(c)">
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

    <!-- Details Modal -->
    <div *ngIf="selectedCustomer" class="modal d-block" tabindex="-1" style="background: rgba(15, 23, 42, 0.5);">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content border-0 shadow">
          <div class="modal-header">
            <h5 class="modal-title fw-bold">Customer Details</h5>
            <button type="button" class="btn-close" (click)="selectedCustomer = null"></button>
          </div>
          <div class="modal-body">
            <dl class="row mb-0">
              <dt class="col-sm-4">Customer ID</dt><dd class="col-sm-8">{{ selectedCustomer.customerId }}</dd>
              <dt class="col-sm-4">Code</dt><dd class="col-sm-8 fw-semibold">{{ selectedCustomer.customerCode }}</dd>
              <dt class="col-sm-4">Name</dt><dd class="col-sm-8">{{ selectedCustomer.name }}</dd>
              <dt class="col-sm-4">Phone</dt><dd class="col-sm-8">{{ selectedCustomer.phone }}</dd>
              <dt class="col-sm-4">Email</dt><dd class="col-sm-8">{{ selectedCustomer.email }}</dd>
              <dt class="col-sm-4">Type</dt><dd class="col-sm-8"><app-status-badge [status]="selectedCustomer.customerType"></app-status-badge></dd>
            </dl>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary" (click)="selectedCustomer = null">Close</button>
          </div>
        </div>
      </div>
    </div>

    <app-confirm-dialog
      [visible]="!!customerToDelete"
      title="Delete Customer"
      [message]="'Delete customer ' + (customerToDelete?.name || '') + ' (' + (customerToDelete?.customerCode || '') + ')?'"
      confirmLabel="Delete"
      (confirmed)="confirmDelete()"
      (cancelled)="customerToDelete = null">
    </app-confirm-dialog>
  `
})
export class CustomersComponent implements OnInit {
  customers: Customer[] = [];
  searchTerm = '';
  loading = false;
  saving = false;
  showForm = false;
  editingId: number | null = null;
  selectedCustomer: Customer | null = null;
  customerToDelete: Customer | null = null;
  errorMessage: string | null = null;
  successMessage: string | null = null;

  readonly customerTypes: CustomerType[] = ['CORPORATE', 'ECOMMERCE', 'WHOLESALE', 'INDIVIDUAL'];
  form: FormGroup;

  constructor(private readonly fb: FormBuilder, private readonly customerService: CustomerService) {
    this.form = this.fb.group({
      customerCode: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(30), Validators.pattern(/^[A-Za-z0-9_-]+$/)]],
      name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(120)]],
      phone: ['', [Validators.required, Validators.pattern(/^[0-9+\-\s]{7,20}$/)]],
      email: ['', [Validators.required, Validators.email, Validators.maxLength(120)]],
      customerType: ['CORPORATE', Validators.required]
    });
  }

  ngOnInit(): void {
    this.loadCustomers();
  }

  loadCustomers(): void {
    this.loading = true;
    this.customerService.getAll(this.searchTerm).subscribe({
      next: (data) => {
        this.customers = data;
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
    this.form.reset({ customerType: 'CORPORATE' });
    this.showForm = true;
  }

  openEditForm(customer: Customer): void {
    this.editingId = customer.customerId ?? null;
    this.form.patchValue(customer);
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
    const payload: Customer = this.form.value;

    const req$ = this.editingId
      ? this.customerService.update(this.editingId, payload)
      : this.customerService.create(payload);

    req$.subscribe({
      next: (saved) => {
        this.saving = false;
        this.successMessage = `Customer ${saved.customerCode} saved successfully.`;
        this.closeForm();
        this.loadCustomers();
      },
      error: (err: Error) => {
        this.saving = false;
        this.errorMessage = err.message;
      }
    });
  }

  promptDelete(customer: Customer): void {
    this.customerToDelete = customer;
  }

  confirmDelete(): void {
    if (!this.customerToDelete?.customerId) return;
    const target = this.customerToDelete;
    this.customerToDelete = null;
    this.customerService.delete(target.customerId!).subscribe({
      next: () => {
        this.successMessage = `Customer ${target.customerCode} deleted.`;
        this.loadCustomers();
      },
      error: (err: Error) => {
        this.errorMessage = err.message;
      }
    });
  }
}
