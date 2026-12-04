# Logistics Shipment and Delivery Tracking System

**Domain:** Logistics / Transportation

---

## 1. Student and Project Details

| Field | Student to complete |
|---|---|
| Group/Team/Batch Name | Group 17 |
| Student Name | 1. Koushik M<br>2. Ashlesh Shetty<br>3. Arjun S V<br>4. Ishan V |
| Student ID / Register Number | 1. 1BM26AI404-T<br>2. IBF25AI030<br>3. IBF25AI025<br>4. 1BF25AI053 |
| Project Title | 11. Logistics Shipment and Delivery Tracking System |
| Course / Lab / Batch | 26AM3SDL1A — JAVA FULL STACK DEVELOPMENT |
| Submission Date | 04-12-2026 |

---

## 2. Problem Statement and Proposed Solution

### Problem statement
Logistics coordinators need to track consignments, customers, delivery addresses, drivers and shipment milestones. Spreadsheet-based tracking makes it difficult to identify delayed deliveries and provide accurate status updates.

### Proposed solution
Develop a shipment operations application to register customers, drivers, delivery hubs, shipments and shipment tracking events. Staff can create a shipment, assign a driver and hub, record pickup/in-transit/out-for-delivery/delivered events and view shipment history. Exclude GPS tracking, route optimisation, customer SMS and security.

### Project objective and scope
Provide manual operational shipment tracking with event history and status reporting. Keep to five entities; shipment address fields are stored on the shipment to avoid a separate address entity.

### Target users
Dispatch coordinators, hub operators, delivery supervisors and customer service executives.

### Core modules
- Customer and driver master management
- Hub directory and shipment registration
- Driver/hub assignment
- Shipment status event recording
- Delayed and delivered shipment dashboard

### Expected outcome
A working Angular application that persists valid data in MySQL through Spring Boot REST APIs. Demonstrate the end-to-end workflow and verify both successful and rejected operations using Postman and the UI.

---

## 3. Webpage Design and Frontend Implementation

| Angular/UI area | Required implementation and explanation |
|---|---|
| Dashboard | `DashboardComponent` (`/dashboard`) fetches `GET /api/shipments/dashboard` to display KPI counts (total shipments, overdue shipments, delivered count, available/total drivers, hubs, customers), status distribution breakdown, an overdue shipments alert table, and recent shipments. |
| Master data pages | `CustomersComponent` (`/customers`), `DriversComponent` (`/drivers`), and `HubsComponent` (`/hubs`) provide list, search/filter, add, edit, detail modal, deactivation (drivers), and guarded delete actions with confirmation dialogs. |
| Transaction pages | `ShipmentsComponent` (`/shipments`) provides shipment registration, driver assignment, tracking-number search, status/date/overdue filters, cancellation, and deletion; `ShipmentDetailComponent` (`/tracking/:trackingNumber`) displays shipment details, chronological tracking timeline, append-only event recording, and explicit correction with remarks. |
| Angular components | Reusable standalone components under `src/app/shared/`: `NavbarComponent` (navigation + quick tracking search), `StatusBadgeComponent` (status indicators), `ConfirmDialogComponent` (confirmation modal), `AlertBannerComponent` (error/success feedback), and `LoadingSpinnerComponent`. |
| Angular services | Centralised `HttpClient` services (`CustomerService`, `DriverService`, `HubService`, `ShipmentService`, `TrackingEventService`) exposing typed `GET`, `POST`, `PUT`, `PATCH`, and `DELETE` methods with shared error extraction (`api-error.util.ts`) and component loading states. |
| Forms and validation | Reactive forms (`FormBuilder`, `Validators`) enforce required fields, min/max lengths, regex formats (codes, phone, email, tracking number), positive numeric weight (`0.01`–`99999.99`), and cross-field date validation (`expectedDeliveryDate >= createdDate`) with field-level error messages. |
| Styling and navigation | Styled with Bootstrap 5, Bootstrap Icons, and custom CSS variables (`src/styles.css`); routed with Angular Router (`src/app/app.routes.ts`) for a responsive desktop/mobile layout. |

### Project-specific pages implemented
- **Logistics dashboard** with shipment status counts and overdue shipments (`/dashboard`)
- **Customer, driver and hub master pages** (`/customers`, `/drivers`, `/hubs`)
- **Shipment creation and assignment form** (`/shipments`)
- **Shipment tracking timeline/detail page** (`/tracking`, `/tracking/:trackingNumber`)
- **Search by tracking number and filter by status/date** (`/shipments` & navbar quick track)

*Built strictly with Angular 18 (`HttpClient`) calling the Spring Boot REST API backend (no React UI or JSON Server).*

---

## 4. Entities, Tables and CRUD Operations

Strictly **five** main persistent entities are implemented (`customers`, `drivers`, `hubs`, `shipments`, `tracking_events`), with destination address fields stored directly on `Shipment`.

| Entity / Table | Suggested fields (PK/FK shown) | Purpose and relationship |
|---|---|---|
| **Customer** (`customers`) | `customerId` (PK), `customerCode`, `name`, `phone`, `email`, `customerType` | A customer can create many shipments (`1 : N`). |
| **Driver** (`drivers`) | `driverId` (PK), `driverCode`, `fullName`, `phone`, `licenceNumber`, `availabilityStatus` | A driver can be assigned to multiple shipments over time (`1 : 0..N`, optional on Shipment). |
| **Hub** (`hubs`) | `hubId` (PK), `hubCode`, `hubName`, `city`, `address`, `contactNumber` | A hub can handle many shipments as origin hub (`1 : N`) and optional hub on tracking events (`1 : 0..N`). |
| **Shipment** (`shipments`) | `shipmentId` (PK), `trackingNumber`, `customerId` (FK), `driverId` (FK nullable), `originHubId` (FK), `destinationAddress`, `destinationCity`, `createdDate`, `expectedDeliveryDate`, `shipmentStatus`, `weight` | Each shipment belongs to one customer and has an origin hub and optional assigned driver. |
| **TrackingEvent** (`tracking_events`) | `eventId` (PK), `shipmentId` (FK), `eventDateTime`, `eventStatus`, `hubId` (FK nullable), `remarks`, `updatedBy` | One shipment has many tracking events (`1 : N`); optional hub reference. |

### CRUD expectations implemented
- **Full CRUD** (`GET` collection/by-ID, `POST`, `PUT`, `DELETE`) implemented for all five entities.
- **Append-only tracking events & explicit correction**: `POST /api/tracking-events` appends milestones; `PUT /api/tracking-events/{id}` requires descriptive audit remarks (minimum 5 characters) via `TrackingEventUpdateRequest`.
- **Automatic status synchronization**: Creating, correcting, or deleting a tracking event automatically synchronizes `Shipment.shipmentStatus` with the latest valid `TrackingEvent` ordered by `(eventDateTime DESC, eventId DESC)`.
- **Deletion protection**: `DELETE /api/shipments/{id}` is rejected with `409 Conflict` if the shipment has any tracking history; `CANCELLED` status-based cancellation is provided via `PATCH /api/shipments/{id}/cancel`. Master records (`Customer`, `Driver`, `Hub`) also return `409 Conflict` if referenced by existing shipments/events.

### Database design & ER Diagram
- Engine: **MySQL 8.0 InnoDB** (`database/schema.sql`)
- Auto-increment `BIGINT` primary keys (`AUTO_INCREMENT`), foreign keys with `ON DELETE RESTRICT`, `UNIQUE` constraints (`customer_code`, `email`, `driver_code`, `licence_number`, `hub_code`, `tracking_number`), `NOT NULL` constraints on mandatory fields, and `DECIMAL(10,2)`, `DATE`, and `DATETIME` types.

```mermaid
erDiagram
    CUSTOMER ||--o{ SHIPMENT : "places (1 to many)"
    DRIVER |o--o{ SHIPMENT : "assigned to (optional 1 to many)"
    HUB ||--o{ SHIPMENT : "origin hub (1 to many)"
    SHIPMENT ||--o{ TRACKING_EVENT : "has history (1 to many)"
    HUB |o--o{ TRACKING_EVENT : "recorded at (optional 1 to many)"

    CUSTOMER {
        bigint customer_id PK
        varchar customer_code UK
        varchar name
        varchar phone
        varchar email UK
        varchar customer_type
    }

    DRIVER {
        bigint driver_id PK
        varchar driver_code UK
        varchar full_name
        varchar phone
        varchar licence_number UK
        varchar availability_status
    }

    HUB {
        bigint hub_id PK
        varchar hub_code UK
        varchar hub_name
        varchar city
        varchar address
        varchar contact_number
    }

    SHIPMENT {
        bigint shipment_id PK
        varchar tracking_number UK
        bigint customer_id FK
        bigint driver_id FK "nullable"
        bigint origin_hub_id FK
        varchar destination_address
        varchar destination_city
        date created_date
        date expected_delivery_date
        varchar shipment_status
        decimal weight
    }

    TRACKING_EVENT {
        bigint event_id PK
        bigint shipment_id FK
        datetime event_date_time
        varchar event_status
        bigint hub_id FK "nullable"
        varchar remarks
        varchar updated_by
    }
```

---

## 5. Frontend, Backend, Database and Connectivity

| Layer | Implementation in this project |
|---|---|
| **Frontend** | Angular 18 standalone components, Angular Router, Reactive Forms with validators, and centralised `HttpClient` services (`CustomerService`, `DriverService`, `HubService`, `ShipmentService`, `TrackingEventService`). |
| **API / connectivity** | JSON REST requests over HTTP (`http://localhost:8080/api/**`) with CORS enabled (`WebConfig.java`) for `http://localhost:4200`. |
| **Backend** | Spring Boot 3.3 REST controllers (`@RestController`) delegating to `@Service` classes applying business validations and `@RestControllerAdvice` (`GlobalExceptionHandler`), backed by Spring Data JPA repositories. |
| **Database** | MySQL 8.0 InnoDB tables (`logistics_tracking_db`) persisting all 5 entities across application restarts. |
| **Testing tools** | Spring Boot MockMvc Integration Tests (`LogisticsTrackingIntegrationTest`), Postman (`postman/Logistics_Tracking_System.postman_collection.json`), Browser DevTools, MySQL Workbench / CLI. |

### Implemented REST API Endpoints
- `GET / POST / PUT / DELETE` `/api/customers` (plus `GET /api/customers/{id}`, `?search=`)
- `GET / POST / PUT / DELETE` `/api/drivers` (plus `GET /api/drivers/{id}`, `PATCH /api/drivers/{id}/deactivate`, `?search=&status=`)
- `GET / POST / PUT / DELETE` `/api/hubs` (plus `GET /api/hubs/{id}`, `?search=`)
- `GET / POST / PUT / DELETE` `/api/shipments` (plus `GET /api/shipments/{id}`, `PATCH /api/shipments/{id}/assign-driver`, `PATCH /api/shipments/{id}/cancel`, `?trackingNumber=&status=&fromDate=&toDate=&overdueOnly=`)
- `GET` `/api/shipments/dashboard`
- `GET` `/api/shipments/{trackingNumber}/timeline`
- `GET / POST / PUT / DELETE` `/api/tracking-events` (plus `GET /api/tracking-events/{id}`, `?shipmentId=&trackingNumber=`)

All validation, duplicate-key, not-found, and business-rule errors return structured JSON (`ApiErrorResponse`) with meaningful HTTP status codes (`400 Bad Request`, `404 Not Found`, `409 Conflict`).

---

## 6. Back-end Server

The Spring Boot REST API connects directly to MySQL 8.0 (`logistics_tracking_db`) using `mysql-connector-j` and Spring Data JPA/Hibernate (`application.properties`). Credentials are read from environment variables (`DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USERNAME`, `DB_PASSWORD`) or a gitignored `application-local.properties` so no secrets are committed. All CRUD operations and milestone updates persist in MySQL across server restarts.

---

## 7. Screenshots: Step-by-Step Evidence

- **Screenshot 1 – Project setup:** Angular and Spring Boot project structure, key folders, and configuration files.

  ![Screenshot 1 – Project setup](screenshots/screenshot_1_setup.png)

- **Screenshot 2 – Home/dashboard:** Main Logistics Operations Dashboard with KPI cards, status breakdown, and overdue shipments alert table.

  ![Screenshot 2 – Home/dashboard](screenshots/screenshot_2_dashboard.png)

- **Screenshot 3 – Create:** Valid Shipment registration form (`TRK-2026-0006`) and newly saved record confirmation.

  ![Screenshot 3 – Create](screenshots/screenshot_3_create.png)

- **Screenshot 4 – Read/list:** Searchable shipment tracking timeline/detail page for `TRK-2026-0001` showing all 4 chronological milestones.

  ![Screenshot 4 – Read/list](screenshots/screenshot_4_read_detail.png)

- **Screenshot 5 – Update:** Editing `TRK-2026-0006` (weight `14.50` -> `18.00` kg, expected date `2026-12-04` -> `2026-12-05`) and persisted update confirmation.

  ![Screenshot 5 – Update](screenshots/screenshot_5_update.png)

- **Screenshot 6 – Delete/status:** Permitted deletion of `TRK-2026-0006` (no tracking history) via confirmation dialog and resulting 5-row list.

  ![Screenshot 6 – Delete/status](screenshots/screenshot_6_delete.png)

- **Screenshot 7 – API/backend:** Live REST API responses for `GET`, `POST`, `PUT`, and `DELETE` against `http://localhost:8080/api`.

  ![Screenshot 7 – API/backend](screenshots/screenshot_7_api.png)

- **Screenshot 8 – Database:** MySQL 8.0 tables, sample rows, and foreign-key relationship evidence in `logistics_tracking_db`.

  ![Screenshot 8 – Database](screenshots/screenshot_8_database.png)

---

## 8. Source Code and GitHub Link

- **Repository / Archive Structure:**
  - `README.md` — Complete setup, run, API, and database instructions
  - `backend/pom.xml` & `backend/src/` — Spring Boot 3.3 REST API source and integration tests
  - `frontend/package.json` & `frontend/src/` — Angular 18 SPA source
  - `database/schema.sql` & `database/sample-data.sql` — MySQL 8.0 InnoDB schema and seed data
  - `postman/Logistics_Tracking_System.postman_collection.json` — Postman v2.1 API test collection
- **GitHub / ZIP Link:** https://github.com/pathfind3er/logistics-shipment-tracking
- **Live Render Deployment:**
  - Frontend: https://logistics-tracking-frontend-k25m.onrender.com
  - Backend API: https://logistics-tracking-backend-cmn4.onrender.com/api/shipments/dashboard
- **Secret Hygiene:** `.gitignore` excludes `application-local.properties`, `.env`, `node_modules/`, `target/`, and `dist/`. No database passwords, API tokens, or personal credentials are committed.

---

## 9. Testing and Results

The following project-specific scenarios and CRUD/validation tests were verified via automated Spring Boot MockMvc integration tests (`LogisticsTrackingIntegrationTest`, `Tests run: 1, Failures: 0, Errors: 0`) and live UI + MySQL execution:

| Test case | Steps / input | Expected result | Actual result |
|---|---|---|---|
| **TC-01: Create customer, driver, hub & register shipment** | `POST /api/customers`, `POST /api/drivers`, `POST /api/hubs`, then `POST /api/shipments` (and UI creation of `TRK-2026-0006` for `CUST-1001`, `HUB-CHN`, `DRV-2002`, weight `14.50`). | All master records and shipment persist with `201 Created`; shipment starts with `CREATED` status and `overdue: false`. | **PASS** — Verified `201 Created` via API tests and live MySQL persistence through the Angular UI. |
| **TC-02: Assign driver & record pickup/in-transit/delivered events** | `PATCH /api/shipments/{id}/assign-driver`, then `POST /api/tracking-events` for `PICKED_UP`, `IN_TRANSIT`, `DELIVERED`; `PUT /api/tracking-events/{id}` with correction remarks. | Driver is linked; each event appends cleanly; explicit correction updates remarks; shipment status syncs to `DELIVERED`. | **PASS** — Verified driver assignment, 3 chronological events appended, correction remarks updated, and synced status `DELIVERED`. |
| **TC-03: Search by tracking number & verify timeline order** | `GET /api/shipments/TRK-2026-0001/timeline` and browser navigation to `/tracking/TRK-2026-0001`. | Returns shipment details and events ordered chronologically (`PICKED_UP` -> `IN_TRANSIT` -> `OUT_FOR_DELIVERY` -> `DELIVERED`). | **PASS** — Returned HTTP `200 OK` and rendered all 4 ordered milestones cleanly in the Angular timeline UI. |
| **TC-04: Reject duplicate tracking number, invalid date, and history deletion** | (a) `POST /api/shipments` with duplicate tracking number; (b) `POST /api/shipments` with `expectedDeliveryDate < createdDate`; (c) `DELETE /api/shipments/{id}` with history vs. without history (`TRK-2026-0006`). | (a) `409 Conflict` duplicate error; (b) `400 Bad Request` date-order error; (c) `409 Conflict` when history exists, `204 No Content` when no history exists. | **PASS** — Verified `409 Conflict`, `400 Bad Request`, `409 Conflict` on history delete, and `204 No Content` / UI deletion on `TRK-2026-0006`. |
| **TC-05: Verify overdue shipment dashboard using past expected date** | Seeded `TRK-2026-0002` (`IN_TRANSIT`, expected `2026-11-28`) & `TRK-2026-0005` (`DELAYED`, expected `2026-11-27`); opened `/dashboard` & `GET /api/shipments/dashboard`. | Active shipments past expected date are flagged `overdue: true` and listed in the Overdue Shipments alert table. | **PASS** — Dashboard displayed `Overdue Shipments: 2` (`TRK-2026-0005` and `TRK-2026-0002`) from MySQL. |
