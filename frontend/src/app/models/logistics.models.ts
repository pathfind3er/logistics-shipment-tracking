export type CustomerType = 'INDIVIDUAL' | 'CORPORATE' | 'ECOMMERCE' | 'WHOLESALE';
export type DriverAvailabilityStatus = 'AVAILABLE' | 'ON_DUTY' | 'ON_LEAVE' | 'INACTIVE';
export type ShipmentStatus =
  | 'CREATED'
  | 'PICKED_UP'
  | 'IN_TRANSIT'
  | 'OUT_FOR_DELIVERY'
  | 'DELIVERED'
  | 'DELAYED'
  | 'CANCELLED';

export interface Customer {
  customerId?: number;
  customerCode: string;
  name: string;
  phone: string;
  email: string;
  customerType: CustomerType;
}

export interface Driver {
  driverId?: number;
  driverCode: string;
  fullName: string;
  phone: string;
  licenceNumber: string;
  availabilityStatus: DriverAvailabilityStatus;
}

export interface Hub {
  hubId?: number;
  hubCode: string;
  hubName: string;
  city: string;
  address: string;
  contactNumber: string;
}

export interface Shipment {
  shipmentId?: number;
  trackingNumber: string;
  customerId: number;
  customerCode?: string;
  customerName?: string;
  driverId?: number | null;
  driverCode?: string | null;
  driverName?: string | null;
  originHubId: number;
  originHubCode?: string;
  originHubName?: string;
  originCity?: string;
  destinationAddress: string;
  destinationCity: string;
  createdDate?: string;
  expectedDeliveryDate: string;
  shipmentStatus?: ShipmentStatus;
  weight: number;
  overdue?: boolean;
  eventCount?: number;
}

export interface TrackingEvent {
  eventId?: number;
  shipmentId: number;
  trackingNumber?: string;
  eventDateTime?: string;
  eventStatus: ShipmentStatus;
  hubId?: number | null;
  hubCode?: string | null;
  hubName?: string | null;
  hubCity?: string | null;
  remarks: string;
  updatedBy: string;
}

export interface ShipmentTimeline {
  shipment: Shipment;
  events: TrackingEvent[];
}

export interface DashboardSummary {
  totalShipments: number;
  totalCustomers: number;
  totalDrivers: number;
  availableDrivers: number;
  totalHubs: number;
  overdueCount: number;
  statusCounts: Record<string, number>;
  overdueShipments: Shipment[];
  recentShipments: Shipment[];
}

export interface ApiErrorResponse {
  timestamp?: string;
  status?: number;
  error?: string;
  message: string;
  path?: string;
  fieldErrors?: Record<string, string>;
}
