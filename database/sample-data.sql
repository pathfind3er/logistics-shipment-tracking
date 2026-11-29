-- ============================================================================
-- Logistics Shipment and Delivery Tracking System - Sample Data
-- ============================================================================

USE logistics_tracking_db;

-- Customers
INSERT INTO customers (customer_code, name, phone, email, customer_type) VALUES
('CUST-1001', 'Apex Retail Solutions', '9840011223', 'dispatch@apexretail.example.com', 'CORPORATE'),
('CUST-1002', 'Meera Krishnan', '9840022334', 'meera.k@example.com', 'INDIVIDUAL'),
('CUST-1003', 'UrbanKart Logistics', '9840033445', 'ops@urbankart.example.com', 'ECOMMERCE'),
('CUST-1004', 'Southern Pharma Distributors', '9840044556', 'supply@southernpharma.example.com', 'WHOLESALE');

-- Drivers
INSERT INTO drivers (driver_code, full_name, phone, licence_number, availability_status) VALUES
('DRV-2001', 'Rajesh Kumar', '9790011122', 'TN09-20190012345', 'ON_DUTY'),
('DRV-2002', 'Suresh Babu', '9790022233', 'KA01-20200054321', 'AVAILABLE'),
('DRV-2003', 'Vikram Nair', '9790033344', 'MH12-20180098765', 'ON_DUTY'),
('DRV-2004', 'Arun Prakash', '9790044455', 'TN01-20210045678', 'ON_LEAVE');

-- Hubs
INSERT INTO hubs (hub_code, hub_name, city, address, contact_number) VALUES
('HUB-CHN', 'Chennai Central Logistics Hub', 'Chennai', 'Plot 14, Guindy Industrial Estate, Chennai 600032', '044-22501100'),
('HUB-BLR', 'Bengaluru Peenya Freight Hub', 'Bengaluru', 'Phase 2, Peenya Industrial Area, Bengaluru 560058', '080-28392200'),
('HUB-HYD', 'Hyderabad Shamshabad Cargo Hub', 'Hyderabad', 'Cargo Road, Shamshabad, Hyderabad 501218', '040-24003300'),
('HUB-MUM', 'Mumbai Bhiwandi Distribution Hub', 'Mumbai', 'Sector 4, Bhiwandi Logistics Park, Thane 421302', '022-25404400');

-- Shipments (includes Delivered, In-Transit, Overdue, Created, Cancelled)
INSERT INTO shipments (
    tracking_number, customer_id, driver_id, origin_hub_id,
    destination_address, destination_city, created_date, expected_delivery_date,
    shipment_status, weight
) VALUES
('TRK-2026-0001', 1, 1, 1, '42 MG Road, Indiranagar', 'Bengaluru', DATE_SUB(CURDATE(), INTERVAL 6 DAY), DATE_SUB(CURDATE(), INTERVAL 3 DAY), 'DELIVERED', 18.50),
('TRK-2026-0002', 3, 3, 2, '18 Banjara Hills Road No 12', 'Hyderabad', DATE_SUB(CURDATE(), INTERVAL 4 DAY), DATE_SUB(CURDATE(), INTERVAL 1 DAY), 'IN_TRANSIT', 42.00),
('TRK-2026-0003', 4, 1, 1, '77 Anna Salai, Teynampet', 'Chennai', DATE_SUB(CURDATE(), INTERVAL 2 DAY), DATE_ADD(CURDATE(), INTERVAL 2 DAY), 'OUT_FOR_DELIVERY', 12.75),
('TRK-2026-0004', 2, NULL, 3, '210 Koregaon Park Lane 5', 'Pune', DATE_SUB(CURDATE(), INTERVAL 1 DAY), DATE_ADD(CURDATE(), INTERVAL 4 DAY), 'CREATED', 5.20),
('TRK-2026-0005', 1, 2, 4, '9 Park Street, Midtown', 'Kolkata', DATE_SUB(CURDATE(), INTERVAL 7 DAY), DATE_SUB(CURDATE(), INTERVAL 2 DAY), 'DELAYED', 65.40);

-- Tracking Events
INSERT INTO tracking_events (shipment_id, event_date_time, event_status, hub_id, remarks, updated_by) VALUES
(1, DATE_SUB(NOW(), INTERVAL 6 DAY), 'PICKED_UP', 1, 'Consignment picked up from Apex Retail warehouse', 'Dispatch Coordinator'),
(1, DATE_SUB(NOW(), INTERVAL 5 DAY), 'IN_TRANSIT', 2, 'Arrived at Bengaluru Peenya Freight Hub', 'Hub Operator BLR'),
(1, DATE_SUB(NOW(), INTERVAL 4 DAY), 'OUT_FOR_DELIVERY', 2, 'Dispatched with driver Rajesh Kumar', 'Hub Operator BLR'),
(1, DATE_SUB(NOW(), INTERVAL 3 DAY), 'DELIVERED', 2, 'Delivered and signed at Indiranagar reception', 'Rajesh Kumar'),

(2, DATE_SUB(NOW(), INTERVAL 4 DAY), 'PICKED_UP', 2, 'Picked up from UrbanKart fulfilment centre', 'Dispatch Coordinator'),
(2, DATE_SUB(NOW(), INTERVAL 3 DAY), 'IN_TRANSIT', 3, 'Line-haul transit towards Hyderabad hub', 'Hub Operator HYD'),

(3, DATE_SUB(NOW(), INTERVAL 2 DAY), 'PICKED_UP', 1, 'Cold-chain medical carton collected', 'Dispatch Coordinator'),
(3, DATE_SUB(NOW(), INTERVAL 1 DAY), 'OUT_FOR_DELIVERY', 1, 'Assigned to morning local delivery van', 'Delivery Supervisor'),

(5, DATE_SUB(NOW(), INTERVAL 7 DAY), 'PICKED_UP', 4, 'Freight pallet picked up at Bhiwandi', 'Dispatch Coordinator'),
(5, DATE_SUB(NOW(), INTERVAL 3 DAY), 'DELAYED', 4, 'Highway weather disruption delayed line-haul departure', 'Hub Operator MUM');
