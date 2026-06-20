-- Test data for sensor_readings table
-- Insert sample sensor readings for the last 7 days
-- Note: tenant_id uses a fixed UUID for demo purposes

INSERT INTO sensor_readings (id, sensor_id, tenant_id, timestamp, value, unit, quality, metadata)
VALUES 
  (gen_random_uuid(), 'SENSOR_001', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', NOW() - INTERVAL '1 hour', 245.5, 'kWh', 95, '{"room": "101", "location": "Building A - Floor 1", "device_type": "smart_meter"}'),
  (gen_random_uuid(), 'SENSOR_001', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', NOW() - INTERVAL '2 hours', 238.2, 'kWh', 92, '{"room": "101", "location": "Building A - Floor 1", "device_type": "smart_meter"}'),
  (gen_random_uuid(), 'SENSOR_001', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', NOW() - INTERVAL '3 hours', 251.8, 'kWh', 98, '{"room": "101", "location": "Building A - Floor 1", "device_type": "smart_meter"}'),
  
  (gen_random_uuid(), 'SENSOR_002', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', NOW() - INTERVAL '1 hour', 312.4, 'kWh', 97, '{"room": "205", "location": "Building A - Floor 2", "device_type": "smart_meter"}'),
  (gen_random_uuid(), 'SENSOR_002', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', NOW() - INTERVAL '2 hours', 305.1, 'kWh', 94, '{"room": "205", "location": "Building A - Floor 2", "device_type": "smart_meter"}'),
  (gen_random_uuid(), 'SENSOR_002', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', NOW() - INTERVAL '3 hours', 298.7, 'kWh', 96, '{"room": "205", "location": "Building A - Floor 2", "device_type": "smart_meter"}'),
  
  (gen_random_uuid(), 'SENSOR_003', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', NOW() - INTERVAL '1 hour', 189.3, 'kWh', 99, '{"area": "main_entrance", "location": "Building B - Lobby", "device_type": "power_monitor"}'),
  (gen_random_uuid(), 'SENSOR_003', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', NOW() - INTERVAL '2 hours', 195.6, 'kWh', 98, '{"area": "main_entrance", "location": "Building B - Lobby", "device_type": "power_monitor"}'),
  
  (gen_random_uuid(), 'SENSOR_004', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', NOW() - INTERVAL '30 minutes', 422.8, 'kWh', 99, '{"critical": true, "location": "Building C - Server Room", "device_type": "ups_monitor"}'),
  (gen_random_uuid(), 'SENSOR_004', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', NOW() - INTERVAL '1 hour', 418.5, 'kWh', 99, '{"critical": true, "location": "Building C - Server Room", "device_type": "ups_monitor"}'),
  (gen_random_uuid(), 'SENSOR_004', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', NOW() - INTERVAL '90 minutes', 415.2, 'kWh', 98, '{"critical": true, "location": "Building C - Server Room", "device_type": "ups_monitor"}'),
  
  -- Add some historical data (last 24 hours)
  (gen_random_uuid(), 'SENSOR_001', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', NOW() - INTERVAL '6 hours', 220.5, 'kWh', 91, '{"room": "101", "location": "Building A - Floor 1", "device_type": "smart_meter"}'),
  (gen_random_uuid(), 'SENSOR_001', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', NOW() - INTERVAL '12 hours', 198.3, 'kWh', 90, '{"room": "101", "location": "Building A - Floor 1", "device_type": "smart_meter"}'),
  (gen_random_uuid(), 'SENSOR_001', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', NOW() - INTERVAL '18 hours', 175.8, 'kWh', 88, '{"room": "101", "location": "Building A - Floor 1", "device_type": "smart_meter"}'),
  (gen_random_uuid(), 'SENSOR_001', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', NOW() - INTERVAL '24 hours', 162.4, 'kWh', 87, '{"room": "101", "location": "Building A - Floor 1", "device_type": "smart_meter"}'),
  
  (gen_random_uuid(), 'SENSOR_002', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', NOW() - INTERVAL '6 hours', 285.2, 'kWh', 93, '{"room": "205", "location": "Building A - Floor 2", "device_type": "smart_meter"}'),
  (gen_random_uuid(), 'SENSOR_002', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', NOW() - INTERVAL '12 hours', 272.8, 'kWh', 91, '{"room": "205", "location": "Building A - Floor 2", "device_type": "smart_meter"}'),
  (gen_random_uuid(), 'SENSOR_002', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', NOW() - INTERVAL '18 hours', 258.5, 'kWh', 89, '{"room": "205", "location": "Building A - Floor 2", "device_type": "smart_meter"}'),
  (gen_random_uuid(), 'SENSOR_002', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', NOW() - INTERVAL '24 hours', 245.1, 'kWh', 90, '{"room": "205", "location": "Building A - Floor 2", "device_type": "smart_meter"}');

-- Verify insertion
SELECT COUNT(*) as total_records FROM sensor_readings;
SELECT sensor_id, COUNT(*) as readings_count FROM sensor_readings GROUP BY sensor_id;
