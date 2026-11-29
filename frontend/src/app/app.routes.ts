import { Routes } from '@angular/router';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { ShipmentsComponent } from './pages/shipments/shipments.component';
import { ShipmentDetailComponent } from './pages/shipment-detail/shipment-detail.component';
import { CustomersComponent } from './pages/customers/customers.component';
import { DriversComponent } from './pages/drivers/drivers.component';
import { HubsComponent } from './pages/hubs/hubs.component';

export const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  { path: 'dashboard', component: DashboardComponent },
  { path: 'shipments', component: ShipmentsComponent },
  { path: 'tracking', component: ShipmentDetailComponent },
  { path: 'tracking/:trackingNumber', component: ShipmentDetailComponent },
  { path: 'customers', component: CustomersComponent },
  { path: 'drivers', component: DriversComponent },
  { path: 'hubs', component: HubsComponent },
  { path: '**', redirectTo: 'dashboard' }
];
