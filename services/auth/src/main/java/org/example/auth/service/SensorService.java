package org.example.auth.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.example.auth.entity.Sensor;
import org.example.auth.entity.Tenant;
import org.example.auth.repository.SensorRepository;
import org.example.auth.repository.TenantRepository;
import org.example.common.enums.SensorStatus;
import org.example.common.enums.SensorType;
import org.example.common.exception.ResourceNotFoundException;
import org.example.common.exception.ValidationException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * Service for managing sensor metadata
 * Provides CRUD operations with multi-tenant isolation
 */
@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class SensorService {

    private final SensorRepository sensorRepository;
    private final TenantRepository tenantRepository;

    /**
     * Create a new sensor
     * 
     * @param sensorId unique sensor identifier
     * @param tenantId tenant ID (for multi-tenant isolation)
     * @param type sensor type
     * @param status sensor status
     * @param location sensor location
     * @param metadata additional metadata (JSONB)
     * @return created sensor entity
     * @throws ValidationException if sensorId already exists or tenant not found
     */
    public Sensor createSensor(String sensorId, UUID tenantId, SensorType type, 
                                SensorStatus status, String location, Map<String, Object> metadata) {
        log.info("Creating new sensor: {} for tenant: {}", sensorId, tenantId);
        
        // Check if sensor ID already exists
        if (sensorRepository.existsBySensorId(sensorId)) {
            throw new ValidationException("Sensor ID already exists: " + sensorId);
        }
        
        // Validate tenant exists and is active
        Tenant tenant = tenantRepository.findById(tenantId)
                .orElseThrow(() -> new ResourceNotFoundException("Tenant not found with ID: " + tenantId));
        
        if (!tenant.getIsActive()) {
            throw new ValidationException("Cannot create sensor for inactive tenant: " + tenantId);
        }
        
        Sensor sensor = Sensor.builder()
                .sensorId(sensorId)
                .tenant(tenant)
                .type(type)
                .status(status != null ? status : SensorStatus.ACTIVE)
                .location(location)
                .metadata(metadata)
                .build();
        
        Sensor createdSensor = sensorRepository.save(sensor);
        log.info("Sensor created successfully with ID: {}", createdSensor.getId());
        
        return createdSensor;
    }

    /**
     * Get all sensors with pagination
     * 
     * @param pageable pagination parameters
     * @return page of sensors
     */
    @Transactional(readOnly = true)
    public Page<Sensor> getAllSensors(Pageable pageable) {
        log.debug("Fetching all sensors with pagination: {}", pageable);
        return sensorRepository.findAll(pageable);
    }

    /**
     * Get sensors by tenant with pagination
     * 
     * @param tenantId tenant ID
     * @param pageable pagination parameters
     * @return page of sensors for the tenant
     */
    @Transactional(readOnly = true)
    public Page<Sensor> getSensorsByTenant(UUID tenantId, Pageable pageable) {
        log.debug("Fetching sensors for tenant: {} with pagination: {}", tenantId, pageable);
        return sensorRepository.findByTenantId(tenantId, pageable);
    }

    /**
     * Get sensors by tenant and type
     * 
     * @param tenantId tenant ID
     * @param type sensor type
     * @return list of sensors
     */
    @Transactional(readOnly = true)
    public List<Sensor> getSensorsByTenantAndType(UUID tenantId, SensorType type) {
        log.debug("Fetching sensors for tenant: {} and type: {}", tenantId, type);
        return sensorRepository.findByTenantIdAndType(tenantId, type);
    }

    /**
     * Get sensors by tenant and status
     * 
     * @param tenantId tenant ID
     * @param status sensor status
     * @param pageable pagination parameters
     * @return page of sensors
     */
    @Transactional(readOnly = true)
    public Page<Sensor> getSensorsByTenantAndStatus(UUID tenantId, SensorStatus status, Pageable pageable) {
        log.debug("Fetching sensors for tenant: {} and status: {} with pagination: {}", tenantId, status, pageable);
        return sensorRepository.findByTenantIdAndStatus(tenantId, status, pageable);
    }

    /**
     * Get active sensors by tenant
     * 
     * @param tenantId tenant ID
     * @return list of active sensors
     */
    @Transactional(readOnly = true)
    public List<Sensor> getActiveSensorsByTenant(UUID tenantId) {
        log.debug("Fetching active sensors for tenant: {}", tenantId);
        return sensorRepository.findActiveSensorsByTenantId(tenantId);
    }

    /**
     * Search sensors by query (sensorId, location)
     * 
     * @param tenantId tenant ID (for multi-tenant isolation)
     * @param query search query
     * @param pageable pagination parameters
     * @return page of matching sensors
     */
    @Transactional(readOnly = true)
    public Page<Sensor> searchSensors(UUID tenantId, String query, Pageable pageable) {
        log.debug("Searching sensors for tenant: {} with query: '{}' with pagination: {}", tenantId, query, pageable);
        return sensorRepository.searchSensorsByTenantId(tenantId, query, pageable);
    }

    /**
     * Get sensor by ID
     * 
     * @param sensorId sensor ID
     * @return sensor entity
     * @throws ResourceNotFoundException if sensor not found
     */
    @Transactional(readOnly = true)
    public Sensor getSensorById(UUID sensorId) {
        log.debug("Fetching sensor by ID: {}", sensorId);
        return sensorRepository.findById(sensorId)
                .orElseThrow(() -> new ResourceNotFoundException("Sensor not found with ID: " + sensorId));
    }

    /**
     * Get sensor by sensor ID string
     * 
     * @param sensorId sensor ID string
     * @return sensor entity
     * @throws ResourceNotFoundException if sensor not found
     */
    @Transactional(readOnly = true)
    public Sensor getSensorBySensorId(String sensorId) {
        log.debug("Fetching sensor by sensorId: {}", sensorId);
        return sensorRepository.findBySensorId(sensorId)
                .orElseThrow(() -> new ResourceNotFoundException("Sensor not found with sensorId: " + sensorId));
    }

    /**
     * Update sensor information
     * 
     * @param sensorId sensor UUID
     * @param type sensor type (optional)
     * @param status sensor status (optional)
     * @param location sensor location (optional)
     * @param metadata sensor metadata (optional)
     * @return updated sensor entity
     * @throws ResourceNotFoundException if sensor not found
     */
    public Sensor updateSensor(UUID sensorId, SensorType type, SensorStatus status, 
                                String location, Map<String, Object> metadata) {
        log.info("Updating sensor: {}", sensorId);
        
        Sensor sensor = getSensorById(sensorId);
        
        // Update fields if provided
        if (type != null) {
            sensor.setType(type);
        }
        
        if (status != null) {
            sensor.setStatus(status);
        }
        
        if (location != null) {
            sensor.setLocation(location);
        }
        
        if (metadata != null) {
            sensor.setMetadata(metadata);
        }
        
        Sensor updatedSensor = sensorRepository.save(sensor);
        log.info("Sensor updated successfully: {}", sensorId);
        
        return updatedSensor;
    }

    /**
     * Delete sensor (soft delete by setting status to INACTIVE)
     * 
     * @param sensorId sensor UUID
     * @throws ResourceNotFoundException if sensor not found
     */
    public void deleteSensor(UUID sensorId) {
        log.info("Deleting (deactivating) sensor: {}", sensorId);
        
        Sensor sensor = getSensorById(sensorId);
        sensor.setStatus(SensorStatus.INACTIVE);
        
        sensorRepository.save(sensor);
        log.info("Sensor deactivated successfully: {}", sensorId);
    }

    /**
     * Hard delete sensor (permanently remove from database)
     * Use with caution - this operation cannot be undone
     * 
     * @param sensorId sensor UUID
     * @throws ResourceNotFoundException if sensor not found
     */
    public void hardDeleteSensor(UUID sensorId) {
        log.warn("Hard deleting sensor: {}", sensorId);
        
        if (!sensorRepository.existsById(sensorId)) {
            throw new ResourceNotFoundException("Sensor not found with ID: " + sensorId);
        }
        
        sensorRepository.deleteById(sensorId);
        log.warn("Sensor permanently deleted: {}", sensorId);
    }

    /**
     * Activate sensor
     * 
     * @param sensorId sensor UUID
     * @return updated sensor entity
     * @throws ResourceNotFoundException if sensor not found
     */
    public Sensor activateSensor(UUID sensorId) {
        log.info("Activating sensor: {}", sensorId);
        
        Sensor sensor = getSensorById(sensorId);
        sensor.setStatus(SensorStatus.ACTIVE);
        
        Sensor activatedSensor = sensorRepository.save(sensor);
        log.info("Sensor activated successfully: {}", sensorId);
        
        return activatedSensor;
    }

    /**
     * Validate tenant ownership of sensor (for multi-tenant isolation)
     * 
     * @param sensorId sensor UUID
     * @param tenantId tenant ID
     * @throws ValidationException if sensor doesn't belong to tenant
     */
    public void validateTenantOwnership(UUID sensorId, UUID tenantId) {
        Sensor sensor = getSensorById(sensorId);
        
        if (!sensor.getTenant().getId().equals(tenantId)) {
            throw new ValidationException("Sensor does not belong to the specified tenant");
        }
    }

    /**
     * Get total sensor count
     * 
     * @return total number of sensors
     */
    @Transactional(readOnly = true)
    public long getTotalSensorCount() {
        return sensorRepository.count();
    }

    /**
     * Get sensor count by tenant
     * 
     * @param tenantId tenant ID
     * @return number of sensors for the tenant
     */
    @Transactional(readOnly = true)
    public long getSensorCountByTenant(UUID tenantId) {
        return sensorRepository.countByTenantId(tenantId);
    }

    /**
     * Get active sensor count by tenant
     * 
     * @param tenantId tenant ID
     * @return number of active sensors for the tenant
     */
    @Transactional(readOnly = true)
    public long getActiveSensorCountByTenant(UUID tenantId) {
        return sensorRepository.countActiveSensorsByTenantId(tenantId);
    }

    /**
     * Get all sensors by tenant (no pagination)
     * 
     * @param tenantId tenant ID
     * @return list of sensors
     */
    @Transactional(readOnly = true)
    public List<Sensor> getAllSensorsByTenant(UUID tenantId) {
        log.debug("Fetching all sensors for tenant: {}", tenantId);
        return sensorRepository.findAllByTenantId(tenantId);
    }
}
