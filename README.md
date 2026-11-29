# 11. Logistics Shipment and Delivery Tracking System

A full-stack **Logistics / Transportation** operations web application built with **Angular 18**, **Spring Boot 3.3 (Java 17)**, and **MySQL 8.0**.

## Features & Core Modules
- **Logistics Operations Dashboard**: Real-time counts by shipment status, available driver capacity, hub/customer totals, recent shipments, and an **Overdue Shipments** alert table (`expectedDeliveryDate < today` for active shipments).
- **Master Data Management**: Full CRUD with search, filtering, details view, and validation for **Customers**, **Drivers** (with deactivation), and **Delivery Hubs**.
- **Shipment Registration & Dispatch**: Create/edit shipments with destination address fields stored directly on the shipment, assign/reassign drivers, search by tracking number, filter by status/expected date range/overdue, and cancel or delete (deletion blocked when tracking history exists).
- **Tracking Timeline & Append-Only Events**: Chronological milestone timeline (`/api/shipments/{trackingNumber}/timeline`) with append-only event recording (`PICKED_UP`, `IN_TRANSIT`, `OUT_FOR_DELIVERY`, `DELIVERED`, `DELAYED`) and explicit correction requiring audit remarks. Shipment status is automatically synchronized with its latest valid tracking event.

## Project Structure
```text
logistics-shipment-tracking/
├── backend/                  # Spring Boot 3.3 REST API (Java 17, Spring Data JPA, Validation)
│   ├── pom.xml
│   └── src/
├── frontend/                 # Angular 18 SPA (Bootstrap 5, Reactive Forms, HttpClient)
│   ├── package.json
│   ├── angular.json
│   └── src/
├── database/
│   ├── schema.sql            # MySQL 8 InnoDB DDL (5 entities)
│   └── sample-data.sql       # Sample records including overdue & delivered shipments
├── postman/
│   └── Logistics_Tracking_System.postman_collection.json
├── report/
│   └── Project_Report.md     # Submission report matching the 9-section template
└── README.md
```

## Database Setup (MySQL 8.0)
1. Start MySQL 8.0 and run the schema and sample-data scripts:
   ```sql
   SOURCE database/schema.sql;
   SOURCE database/sample-data.sql;
   ```
2. Configure database credentials via environment variables (never commit passwords):
   ```powershell
   $env:DB_HOST="localhost"
   $env:DB_PORT="3306"
   $env:DB_NAME="logistics_tracking_db"
   $env:DB_USERNAME="root"
   $env:DB_PASSWORD="<your-mysql-password>"
   ```

## Running the Backend (Spring Boot)
```powershell
cd backend
mvn test            # Runs integration test suite (H2 in MySQL compatibility mode)
mvn spring-boot:run # Starts REST API on http://localhost:8080
```

## Running the Frontend (Angular)
```powershell
cd frontend
npm install
npm start           # Starts Angular dev server on http://localhost:4200
```

## REST API Endpoint Summary
| Resource | Methods | Endpoint | Notes |
|---|---|---|---|
| Customers | `GET`, `POST`, `PUT`, `DELETE` | `/api/customers` | Search via `?search=`; delete blocked if customer has shipments (`409`) |
| Drivers | `GET`, `POST`, `PUT`, `PATCH`, `DELETE` | `/api/drivers` | Filter via `?search=&status=`; `/deactivate` sets `INACTIVE` |
| Hubs | `GET`, `POST`, `PUT`, `DELETE` | `/api/hubs` | Search via `?search=`; delete blocked if referenced (`409`) |
| Shipments | `GET`, `POST`, `PUT`, `PATCH`, `DELETE` | `/api/shipments` | Filters `?trackingNumber=&status=&fromDate=&toDate=&overdueOnly=`; `/{id}/assign-driver`, `/{id}/cancel`; delete blocked with history (`409`) |
| Dashboard | `GET` | `/api/shipments/dashboard` | Returns counts, status breakdown, overdue & recent shipments |
| Timeline | `GET` | `/api/shipments/{trackingNumber}/timeline` | Returns shipment details + ordered tracking events |
| Tracking Events | `GET`, `POST`, `PUT`, `DELETE` | `/api/tracking-events` | Append events; `PUT` requires correction remarks; syncs shipment status |

## Security Note
Do not commit database passwords, tokens, or personal credentials. `application.properties` reads `DB_USERNAME` and `DB_PASSWORD` from environment variables (and optionally a gitignored `backend/application-local.properties`).

## Deploying on Render
The repository includes a Render Blueprint (`render.yaml`), `backend/Dockerfile`, and `frontend/src/environments/environment.prod.ts`:
1. Provision a MySQL 8.0 database (e.g. Aiven, TiDB Cloud, or Railway) and execute `database/schema.sql` and `database/sample-data.sql`.
2. Push this repository to GitHub.
3. In Render Dashboard, choose **New + -> Blueprint**, select your GitHub repo, and enter the MySQL credentials (`DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USERNAME`, `DB_PASSWORD`) when prompted.
4. Once `logistics-tracking-backend` and `logistics-tracking-frontend` deploy, confirm `frontend/src/environments/environment.prod.ts` matches your backend `.onrender.com` URL and `CORS_ALLOWED_ORIGINS` matches your frontend `.onrender.com` URL.
