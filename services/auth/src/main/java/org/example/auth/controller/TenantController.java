package org.example.auth.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.example.auth.dto.CreateTenantRequest;
import org.example.auth.dto.TenantDTO;
import org.example.auth.dto.UpdateTenantRequest;
import org.example.auth.entity.Tenant;
import org.example.auth.service.TenantService;
import org.example.common.dto.ApiResponse;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

/**
 * REST controller for tenant management (Admin only)
 * Provides endpoints for CRUD operations on tenants
 */
@RestController
@RequestMapping("/api/v1/auth/tenants")
@RequiredArgsConstructor
@Slf4j
public class TenantController {

    private final TenantService tenantService;

    /**
     * Create a new tenant
     * 
     * @param request tenant creation request
     * @return created tenant details
     */
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<TenantDTO> createTenant(@Valid @RequestBody CreateTenantRequest request) {
        log.info("Creating new tenant: {}", request.getName());
        
        Tenant tenant = tenantService.createTenant(
                request.getName(),
                request.getDescription(),
                request.getIsActive()
        );
        
        TenantDTO tenantDTO = convertToDTO(tenant);
        
        return ApiResponse.success(tenantDTO, "Tenant created successfully");
    }

    /**
     * Get all tenants with pagination and optional filters
     * 
     * @param isActive optional active status filter
     * @param search optional search query (name)
     * @param page page number (default: 0)
     * @param size page size (default: 20)
     * @param sortBy sort field (default: createdAt)
     * @param sortDir sort direction (default: desc)
     * @return paginated list of tenants
     */
    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Map<String, Object>> getAllTenants(
            @RequestParam(required = false) Boolean isActive,
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDir) {
        
        log.info("Fetching tenants - isActive: {}, search: '{}', page: {}, size: {}", 
                 isActive, search, page, size);
        
        // Create pageable with sorting
        Sort sort = sortDir.equalsIgnoreCase("asc") 
                ? Sort.by(sortBy).ascending() 
                : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);
        
        // Fetch tenants based on filters
        Page<Tenant> tenantPage;
        if (search != null && !search.trim().isEmpty()) {
            tenantPage = tenantService.searchTenantsByName(search.trim(), pageable);
        } else if (isActive != null) {
            tenantPage = tenantService.getTenantsByStatus(isActive, pageable);
        } else {
            tenantPage = tenantService.getAllTenants(pageable);
        }
        
        // Convert to DTOs
        Page<TenantDTO> tenantDTOPage = tenantPage.map(this::convertToDTO);
        
        // Build response with pagination metadata
        Map<String, Object> response = new HashMap<>();
        response.put("tenants", tenantDTOPage.getContent());
        response.put("currentPage", tenantDTOPage.getNumber());
        response.put("totalItems", tenantDTOPage.getTotalElements());
        response.put("totalPages", tenantDTOPage.getTotalPages());
        response.put("pageSize", tenantDTOPage.getSize());
        response.put("hasNext", tenantDTOPage.hasNext());
        response.put("hasPrevious", tenantDTOPage.hasPrevious());
        
        return ApiResponse.success(response, "Tenants retrieved successfully");
    }

    /**
     * Get tenant by ID
     * 
     * @param id tenant ID
     * @return tenant details
     */
    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<TenantDTO> getTenantById(@PathVariable UUID id) {
        log.info("Fetching tenant by ID: {}", id);
        
        Tenant tenant = tenantService.getTenantById(id);
        TenantDTO tenantDTO = convertToDTO(tenant);
        
        return ApiResponse.success(tenantDTO, "Tenant retrieved successfully");
    }

    /**
     * Update tenant information
     * 
     * @param id tenant ID
     * @param request update request
     * @return updated tenant details
     */
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<TenantDTO> updateTenant(
            @PathVariable UUID id,
            @Valid @RequestBody UpdateTenantRequest request) {
        
        log.info("Updating tenant: {}", id);
        
        Tenant updatedTenant = tenantService.updateTenant(
                id,
                request.getName(),
                request.getDescription(),
                request.getIsActive()
        );
        
        TenantDTO tenantDTO = convertToDTO(updatedTenant);
        
        return ApiResponse.success(tenantDTO, "Tenant updated successfully");
    }

    /**
     * Delete tenant (soft delete - deactivates the tenant)
     * 
     * @param id tenant ID
     * @return success message
     */
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Void> deleteTenant(@PathVariable UUID id) {
        log.info("Deleting tenant: {}", id);
        
        tenantService.deleteTenant(id);
        
        return ApiResponse.success(null, "Tenant deleted successfully");
    }

    /**
     * Activate tenant
     * 
     * @param id tenant ID
     * @return updated tenant details
     */
    @PutMapping("/{id}/activate")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<TenantDTO> activateTenant(@PathVariable UUID id) {
        log.info("Activating tenant: {}", id);
        
        Tenant activatedTenant = tenantService.activateTenant(id);
        TenantDTO tenantDTO = convertToDTO(activatedTenant);
        
        return ApiResponse.success(tenantDTO, "Tenant activated successfully");
    }

    /**
     * Deactivate tenant
     * 
     * @param id tenant ID
     * @return updated tenant details
     */
    @PutMapping("/{id}/deactivate")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<TenantDTO> deactivateTenant(@PathVariable UUID id) {
        log.info("Deactivating tenant: {}", id);
        
        Tenant deactivatedTenant = tenantService.deactivateTenant(id);
        TenantDTO tenantDTO = convertToDTO(deactivatedTenant);
        
        return ApiResponse.success(tenantDTO, "Tenant deactivated successfully");
    }

    /**
     * Get tenant statistics
     * 
     * @return tenant statistics
     */
    @GetMapping("/stats")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Map<String, Object>> getTenantStats() {
        log.info("Fetching tenant statistics");
        
        Map<String, Object> stats = new HashMap<>();
        stats.put("totalTenants", tenantService.getTotalTenantCount());
        stats.put("activeTenants", tenantService.getActiveTenantCount());
        
        return ApiResponse.success(stats, "Tenant statistics retrieved successfully");
    }

    /**
     * Get sensors for a tenant
     * Note: This endpoint delegates to SensorController for actual implementation
     * Kept here for RESTful resource nesting
     * 
     * @param id tenant ID
     * @return redirect message to sensor endpoint
     */
    @GetMapping("/{id}/sensors")
    @PreAuthorize("isAuthenticated()")
    public ApiResponse<Map<String, String>> getTenantSensors(@PathVariable UUID id) {
        log.info("Redirecting to sensor endpoint for tenant: {}", id);
        
        Map<String, String> response = new HashMap<>();
        response.put("message", "Please use GET /api/v1/auth/sensors/tenant/" + id + " or GET /api/v1/auth/sensors?tenantId=" + id);
        response.put("tenantId", id.toString());
        
        return ApiResponse.success(response, "Use sensor endpoint for sensor management");
    }

    /**
     * Convert Tenant entity to TenantDTO
     */
    private TenantDTO convertToDTO(Tenant tenant) {
        return TenantDTO.builder()
                .id(tenant.getId())
                .name(tenant.getName())
                .description(tenant.getDescription())
                .isActive(tenant.getIsActive())
                .createdAt(tenant.getCreatedAt())
                .updatedAt(tenant.getUpdatedAt())
                .createdBy(tenant.getCreatedBy())
                .lastModifiedBy(tenant.getUpdatedBy())
                .build();
    }
}
