import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, RouterLinkActive],
  template: `
    <nav class="navbar navbar-expand-lg navbar-dark shadow-sm" style="background-color: #0f2942;">
      <div class="container-fluid px-3 px-lg-4">
        <a class="navbar-brand d-flex align-items-center fw-bold" routerLink="/dashboard">
          <i class="bi bi-truck-front-fill text-info me-2 fs-4"></i>
          <span>LogiTrack <span class="fw-normal text-info-emphasis small d-none d-sm-inline">Ops</span></span>
        </a>

        <button
          class="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#mainNavbar"
          aria-controls="mainNavbar"
          aria-expanded="false"
          aria-label="Toggle navigation">
          <span class="navbar-toggler-icon"></span>
        </button>

        <div class="collapse navbar-collapse" id="mainNavbar">
          <ul class="navbar-nav me-auto mb-2 mb-lg-0">
            <li class="nav-item">
              <a class="nav-link" routerLink="/dashboard" routerLinkActive="active fw-semibold">
                <i class="bi bi-speedometer2 me-1"></i>Dashboard
              </a>
            </li>
            <li class="nav-item">
              <a class="nav-link" routerLink="/shipments" routerLinkActive="active fw-semibold">
                <i class="bi bi-box-seam me-1"></i>Shipments
              </a>
            </li>
            <li class="nav-item">
              <a class="nav-link" routerLink="/tracking" routerLinkActive="active fw-semibold">
                <i class="bi bi-geo-alt me-1"></i>Track Timeline
              </a>
            </li>
            <li class="nav-item">
              <a class="nav-link" routerLink="/customers" routerLinkActive="active fw-semibold">
                <i class="bi bi-people me-1"></i>Customers
              </a>
            </li>
            <li class="nav-item">
              <a class="nav-link" routerLink="/drivers" routerLinkActive="active fw-semibold">
                <i class="bi bi-person-badge me-1"></i>Drivers
              </a>
            </li>
            <li class="nav-item">
              <a class="nav-link" routerLink="/hubs" routerLinkActive="active fw-semibold">
                <i class="bi bi-building me-1"></i>Hubs
              </a>
            </li>
          </ul>

          <form class="d-flex" (ngSubmit)="onQuickTrack()">
            <div class="input-group input-group-sm">
              <input
                type="text"
                class="form-control bg-light border-0"
                placeholder="Track # (e.g. TRK-2026-0001)"
                [(ngModel)]="quickTrackingNumber"
                name="quickTrackingNumber"
                aria-label="Quick tracking search" />
              <button class="btn btn-info text-dark fw-semibold" type="submit">
                <i class="bi bi-search me-1"></i>Track
              </button>
            </div>
          </form>
        </div>
      </div>
    </nav>
  `
})
export class NavbarComponent {
  quickTrackingNumber = '';

  constructor(private readonly router: Router) {}

  onQuickTrack(): void {
    const trimmed = this.quickTrackingNumber.trim();
    if (trimmed) {
      this.router.navigate(['/tracking', trimmed]);
      this.quickTrackingNumber = '';
    }
  }
}
