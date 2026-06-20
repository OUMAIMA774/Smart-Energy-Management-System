package org.example.auth.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.example.auth.dto.CreateSensorRequest;
import org.example.auth.dto.SensorDTO;
import org.example.auth.dto.UpdateSensorRequest;
import org.example.auth.entity.Sensor;
import org.example.auth.service.SensorService;
import org.example.common.dto.ApiResponse;
import org.example.common.enums.SensorStatus;
import org.example.common.enums.SensorType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

/**
 * REST controller for sensor metadata management
 * Provides endpoints for CRUD operations with multi-tenant isolation
 */
@RestController
@RequestMapping("/api/v1/auth/sensors")
@RequiredArgsConstructor
@Slf4j
public class SensorController {

    private final SensorService sensorService;

    /**
     * Create a new sensor
     * 
     * @param request sensor creation request
     * @return created sensor details
     */
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("isAuthenticated()")
    public ApiResponse<SensorDTO> createSensor(@Valid @RequestBody CreateSensorRequest request) {
        log.info("Creating new sensor: {} for tenant: {}", request.getSensorId(), request.getTenantId());
        
        Sensor sensor = sensorService.createSensor(
                request.getSensorId(),
                request.getTenantId(),
                request.getType(),
                request.getStatus(),
                request.getLocation(),
                request.getMetadata()
        );
        
        SensorDTO sensorDTO = convertToDTO(sensor);
        
        return ApiResponse.success(sensorDTO, "Sensor created successfully");
    }

    /**
     * Get all sensors with pagination and optional filters
     * 
     * @param tenantId optional tenant filter
     * @param type optional sensor type filter
     * @param status optional sensor status filter
     * @param search optional search query
     * @param page page number (default: 0)
     * @param size page size (default: 20)
     * @param sortBy sort field (default: createdAt)
     * @param sortDir sort direction (default: desc)
     * @return paginated list of sensors
     */
    @GetMapping
    @PreAuthorize("isAuthenticated()")
    public ApiResponse<Map<String, Object>> getAllSensors(
            @RequestParam(required = false) UUID tenantId,
            @RequestParam(required = false) SensorType type,
            @RequestParam(required = false) SensorStatus status,
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDir) {
        
        log.info("Fetching sensors - tenantId: {}, type: {}, status: {}, search: '{}', page: {}, size: {}", 
                 tenantId, type, status, search, page, size);
        
        // Create pageable with sorting
        Sort sort = sortDir.equalsIgnoreCase("asc") 
                ? Sort.by(sortBy).ascending() 
                : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);
        
        // Fetch sensors based on filters
        Page<Sensor> sensorPage;
        
        if (tenantId != null) {
            if (search != null && !search.trim().isEmpty()) {
                sensorPage = sensorService.searchSensors(tenantId, search.trim(), pageable);
            } else if (status != null) {
                sensorPage = sensorService.getSensorsByTenantAndStatus(tenantId, status, pageable);
            } else {
                sensorPage = sensorService.getSensorsByTenant(tenantId, pageable);
            }
        } else {
            // For ADMIN users - can see all sensors
            sensorPage = sensorService.getAllSensors(pageable);
        }
        
        // Convert to DTOs
        Page<SensorDTO> sensorDTOPage = sensorPage.map(this::convertToDTO);
        
        // Build response with pagination metadata
        Map<String, Object> response = new HashMap<>();
        response.put("sensors", sensorDTOPage.getContent());
        response.put("currentPage", sensorDTOPage.getNumber());
        response.put("totalItems", sensorDTOPage.getTotalElements());
        response.put("totalPages", sensorDTOPage.getTotalPages());
        response.put("pageSize", sensorDTOPage.getSize());
        response.put("hasNext", sensorDTOPage.hasNext());
        response.put("hasPrevious", sensorDTOPage.hasPrevious());
        
        return ApiResponse.success(response, "Sensors retrieved successfully");
    }

    /**
     * Get sensor by ID
     * 
     * @param id sensor UUID
     * @return sensor details
     */
    @GetMapping("/{id}")
    @PreAuthorize("isAuthenticated()")
    public ApiResponse<SensorDTO> getSensorById(@PathVariable UUID id) {
        log.info("Fetching sensor by ID: {}", id);
        
        Sensor sensor = sensorService.getSensorById(id);
        SensorDTO sensorDTO = convertToDTO(sensor);
        
        return ApiResponse.success(sensorDTO, "Sensor retrieved successfully");
    }

    /**
     * Update sensor information
     * 
     * @param id sensor UUID
     * @param request update request
     * @return updated sensor details
     */
    @PutMapping("/{id}")
    @PreAuthorize("isAuthenticated()")
    public ApiResponse<SensorDTO> updateSensor(
            @PathVariable UUID id,
            @Valid @RequestBody UpdateSensorRequest request) {
        
        log.info("Updating sensor: {}", id);
        
        Sensor updatedSensor = sensorService.updateSensor(
                id,
                request.getType(),
                request.getStatus(),
                request.getLocation(),
                request.getMetadata()
        );
        
        SensorDTO sensorDTO = convertToDTO(updatedSensor);
        
        return ApiResponse.success(sensorDTO, "Sensor updated successfully");
    }

    /**
     * Delete sensor (soft delete - sets status to INACTIVE)
     * 
     * @param id sensor UUID
     * @return success message
     */
    @DeleteMapping("/{id}")
    @PreAuthorize("isAuthenticated()")
    public ApiResponse<Void> deleteSensor(@PathVariable UUID id) {
        log.info("Deleting sensor: {}", id);
        
        sensorService.deleteSensor(id);
        
        return ApiResponse.success(null, "Sensor deleted successfully");
    }

    /**
     * Activate sensor
     * 
     * @param id sensor UUID
     * @return updated sensor details
     */
    @PutMapping("/{id}/activate")
    @PreAuthorize("isAuthenticated()")
    public ApiResponse<SensorDTO> activateSensor(@PathVariable UUID id) {
        log.info("Activating sensor: {}", id);
        
        Sensor activatedSensor = sensorService.activateSensor(id);
        SensorDTO sensorDTO = convertToDTO(activatedSensor);
        
        return ApiResponse.success(sensorDTO, "Sensor activated successfully");
    }

    /**
     * Get sensors by tenant ID
     * 
     * @param tenantId tenant UUID
     * @param page page number (default: 0)
     * @param size page size (default: 20)
     * @param sortBy sort field (default: createdAt)
     * @param sortDir sort direction (default: desc)
     * @return paginated list of sensors for the tenant
     */
    @GetMapping("/tenant/{tenantId}")
    @PreAuthorize("isAuthenticated()")
    public ApiResponse<Map<String, Object>> getSensorsByTenant(
            @PathVariable UUID tenantId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDir) {
        
        log.info("Fetching sensors for tenant: {}, page: {}, size: {}", tenantId, page, size);
        
        // Create pageable with sorting
        Sort sort = sortDir.equalsIgnoreCase("asc") 
                ? Sort.by(sortBy).ascending() 
                : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);
        
        // Fetch sensors for tenant
        Page<Sensor> sensorPage = sensorService.getSensorsByTenant(tenantId, pageable);
        
        // Convert to DTOs
        Page<SensorDTO> sensorDTOPage = sensorPage.map(this::convertToDTO);
        
        // Build response with pagination metadata
        Map<String, Object> response = new HashMap<>();
        response.put("sensors", sensorDTOPage.getContent());
        response.put("currentPage", sensorDTOPage.getNumber());
        response.put("totalItems", sensorDTOPage.getTotalElements());
        response.put("totalPages", sensorDTOPage.getTotalPages());
        response.put("pageSize", sensorDTOPage.getSize());
        response.put("hasNext", sensorDTOPage.hasNext());
        response.put("hasPrevious", sensorDTOPage.hasPrevious());
        
        return ApiResponse.success(response, "Sensors retrieved successfully");
    }

    /**
     * Get sensor statistics by tenant
     * 
     * @param tenantId tenant UUID
     * @return sensor statistics
     */
    @GetMapping("/tenant/{tenantId}/stats")
    @PreAuthorize("isAuthenticated()")
    public ApiResponse<Map<String, Object>> getSensorStatsByTenant(@PathVariable UUID tenantId) {
        log.info("Fetching sensor statistics for tenant: {}", tenantId);
        
        Map<String, Object> stats = new HashMap<>();
        stats.put("totalSensors", sensorService.getSensorCountByTenant(tenantId));
        stats.put("activeSensors", sensorService.getActiveSensorCountByTenant(tenantId));
        
        return ApiResponse.success(stats, "Sensor statistics retrieved successfully");
    }

    /**
     * Get all sensors for a tenant (no pagination) - for TenantController compatibility
     * 
     * @param tenantId tenant UUID
     * @return list of all sensors for the tenant
     */
    @GetMapping("/by-tenant/{tenantId}")
    @PreAuthorize("isAuthenticated()")
    public ApiResponse<List<SensorDTO>> getAllSensorsByTenant(@PathVariable UUID tenantId) {
        log.info("Fetching all sensors for tenant: {}", tenantId);
        
        List<Sensor> sensors = sensorService.getAllSensorsByTenant(tenantId);
        List<SensorDTO> sensorDTOs = sensors.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
        
        return ApiResponse.success(sensorDTOs, "Sensors retrieved successfully");
    }

    /**
     * Convert Sensor entity to SensorDTO
     */
    private SensorDTO convertToDTO(Sensor sensor) {
        return SensorDTO.builder()
                .id(sensor.getId())
                .sensorId(sensor.getSensorId())
                .tenantId(sensor.getTenant() != null ? sensor.getTenant().getId() : null)
                .tenantName(sensor.getTenant() != null ? sensor.getTenant().getName() : null)
                .type(sensor.getType())
                .status(sensor.getStatus())
                .location(sensor.getLocation())
                .metadata(sensor.getMetadata())
                .createdAt(sensor.getCreatedAt())
                .updatedAt(sensor.getUpdatedAt())
                .createdBy(null)  // Sensor entity doesn't have audit fields
                .lastModifiedBy(null)  // Sensor entity doesn't have audit fields
                .build();
    }
}
