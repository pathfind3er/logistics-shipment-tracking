-- ============================================================================
-- Logistics Shipment and Delivery Tracking System
-- MySQL 8.0 InnoDB Schema (Strictly 5 Entities)
-- ============================================================================

CREATE DATABASE IF NOT EXISTS logistics_tracking_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE logistics_tracking_db;

-- Drop tables in reverse dependency order for clean re-initialization
DROP TABLE IF EXISTS tracking_events;
DROP TABLE IF EXISTS shipments;
DROP TABLE IF EXISTS hubs;
DROP TABLE IF EXISTS drivers;
DROP TABLE IF EXISTS customers;

-- 1. Customer Master Table
CREATE TABLE customers (
    customer_id BIGINT NOT NULL AUTO_INCREMENT,
    customer_code VARCHAR(30) NOT NULL,
    name VARCHAR(120) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    email VARCHAR(120) NOT NULL,
    customer_type VARCHAR(30) NOT NULL,
    CONSTRAINT pk_customers PRIMARY KEY (customer_id),
    CONSTRAINT uk_customers_code UNIQUE (customer_code),
    CONSTRAINT uk_customers_email UNIQUE (email)
) ENGINE=InnoDB;

-- 2. Driver Master Table
CREATE TABLE drivers (
    driver_id BIGINT NOT NULL AUTO_INCREMENT,
    driver_code VARCHAR(30) NOT NULL,
    full_name VARCHAR(120) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    licence_number VARCHAR(50) NOT NULL,
    availability_status VARCHAR(30) NOT NULL,
    CONSTRAINT pk_drivers PRIMARY KEY (driver_id),
    CONSTRAINT uk_drivers_code UNIQUE (driver_code),
    CONSTRAINT uk_drivers_licence UNIQUE (licence_number)
) ENGINE=InnoDB;

-- 3. Delivery Hub Master Table
CREATE TABLE hubs (
    hub_id BIGINT NOT NULL AUTO_INCREMENT,
    hub_code VARCHAR(30) NOT NULL,
    hub_name VARCHAR(120) NOT NULL,
    city VARCHAR(80) NOT NULL,
    address VARCHAR(255) NOT NULL,
    contact_number VARCHAR(20) NOT NULL,
    CONSTRAINT pk_hubs PRIMARY KEY (hub_id),
    CONSTRAINT uk_hubs_code UNIQUE (hub_code)
) ENGINE=InnoDB;

-- 4. Shipment Transaction Table (destination address fields stored directly on shipment)
CREATE TABLE shipments (
    shipment_id BIGINT NOT NULL AUTO_INCREMENT,
    tracking_number VARCHAR(40) NOT NULL,
    customer_id BIGINT NOT NULL,
    driver_id BIGINT NULL,
    origin_hub_id BIGINT NOT NULL,
    destination_address VARCHAR(255) NOT NULL,
    destination_city VARCHAR(80) NOT NULL,
    created_date DATE NOT NULL,
    expected_delivery_date DATE NOT NULL,
    shipment_status VARCHAR(30) NOT NULL,
    weight DECIMAL(10, 2) NOT NULL,
    CONSTRAINT pk_shipments PRIMARY KEY (shipment_id),
    CONSTRAINT uk_shipments_tracking_number UNIQUE (tracking_number),
    CONSTRAINT fk_shipments_customer FOREIGN KEY (customer_id)
        REFERENCES customers (customer_id)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_shipments_driver FOREIGN KEY (driver_id)
        REFERENCES drivers (driver_id)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_shipments_origin_hub FOREIGN KEY (origin_hub_id)
        REFERENCES hubs (hub_id)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT chk_shipments_weight CHECK (weight > 0),
    CONSTRAINT chk_shipments_dates CHECK (expected_delivery_date >= created_date)
) ENGINE=InnoDB;

-- 5. Tracking Event Table (append-only log with explicit correction support)
CREATE TABLE tracking_events (
    event_id BIGINT NOT NULL AUTO_INCREMENT,
    shipment_id BIGINT NOT NULL,
    event_date_time DATETIME NOT NULL,
    event_status VARCHAR(30) NOT NULL,
    hub_id BIGINT NULL,
    remarks VARCHAR(500) NOT NULL,
    updated_by VARCHAR(100) NOT NULL,
    CONSTRAINT pk_tracking_events PRIMARY KEY (event_id),
    CONSTRAINT fk_tracking_events_shipment FOREIGN KEY (shipment_id)
        REFERENCES shipments (shipment_id)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_tracking_events_hub FOREIGN KEY (hub_id)
        REFERENCES hubs (hub_id)
        ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE INDEX idx_shipments_status ON shipments (shipment_status);
CREATE INDEX idx_shipments_expected_date ON shipments (expected_delivery_date);
CREATE INDEX idx_tracking_events_shipment_dt ON tracking_events (shipment_id, event_date_time);
