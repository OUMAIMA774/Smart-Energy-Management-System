package org.example.auth.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.example.auth.entity.Tenant;
import org.example.auth.repository.TenantRepository;
import org.example.common.exception.ResourceNotFoundException;
import org.example.common.exception.ValidationException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

/**
 * Service for managing tenant operations (Admin only)
 * Provides CRUD operations for multi-tenant management
 */
@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class TenantService {

    private final TenantRepository tenantRepository;

    /**
     * Create a new tenant
     * 
     * @param name tenant name (must be unique)
     * @param description tenant description
     * @param isActive active status
     * @return created tenant entity
     * @throws ValidationException if tenant name already exists
     */
    public Tenant createTenant(String name, String description, Boolean isActive) {
        log.info("Creating new tenant: {}", name);
        
        // Check if tenant name already exists
        if (tenantRepository.existsByName(name)) {
            throw new ValidationException("Tenant name already exists: " + name);
        }
        
        Tenant tenant = Tenant.builder()
                .name(name)
                .description(description)
                .isActive(isActive != null ? isActive : true)
                .build();
        
        Tenant createdTenant = tenantRepository.save(tenant);
        log.info("Tenant created successfully with ID: {}", createdTenant.getId());
        
        return createdTenant;
    }

    /**
     * Get all tenants with pagination
     * 
     * @param pageable pagination parameters
     * @return page of tenants
     */
    @Transactional(readOnly = true)
    public Page<Tenant> getAllTenants(Pageable pageable) {
        log.debug("Fetching all tenants with pagination: {}", pageable);
        return tenantRepository.findAll(pageable);
    }

    /**
     * Get active tenants with pagination
     * 
     * @param pageable pagination parameters
     * @return page of active tenants
     */
    @Transactional(readOnly = true)
    public Page<Tenant> getActiveTenants(Pageable pageable) {
        log.debug("Fetching active tenants with pagination: {}", pageable);
        return tenantRepository.findByIsActiveTrue(pageable);
    }

    /**
     * Get tenants by active status with pagination
     * 
     * @param isActive active status
     * @param pageable pagination parameters
     * @return page of tenants with specified status
     */
    @Transactional(readOnly = true)
    public Page<Tenant> getTenantsByStatus(Boolean isActive, Pageable pageable) {
        log.debug("Fetching tenants with isActive: {} with pagination: {}", isActive, pageable);
        return tenantRepository.findByIsActive(isActive, pageable);
    }

    /**
     * Search tenants by name
     * 
     * @param name search query
     * @param pageable pagination parameters
     * @return page of matching tenants
     */
    @Transactional(readOnly = true)
    public Page<Tenant> searchTenantsByName(String name, Pageable pageable) {
        log.debug("Searching tenants with name: '{}' with pagination: {}", name, pageable);
        return tenantRepository.searchByName(name, pageable);
    }

    /**
     * Get tenant by ID
     * 
     * @param tenantId tenant ID
     * @return tenant entity
     * @throws ResourceNotFoundException if tenant not found
     */
    @Transactional(readOnly = true)
    public Tenant getTenantById(UUID tenantId) {
        log.debug("Fetching tenant by ID: {}", tenantId);
        return tenantRepository.findById(tenantId)
                .orElseThrow(() -> new ResourceNotFoundException("Tenant not found with ID: " + tenantId));
    }

    /**
     * Get tenant by name
     * 
     * @param name tenant name
     * @return tenant entity
     * @throws ResourceNotFoundException if tenant not found
     */
    @Transactional(readOnly = true)
    public Tenant getTenantByName(String name) {
        log.debug("Fetching tenant by name: {}", name);
        return tenantRepository.findByName(name)
                .orElseThrow(() -> new ResourceNotFoundException("Tenant not found with name: " + name));
    }

    /**
     * Update tenant information
     * 
     * @param tenantId tenant ID
     * @param name tenant name (optional, must be unique)
     * @param description tenant description (optional)
     * @param isActive active status (optional)
     * @return updated tenant entity
     * @throws ResourceNotFoundException if tenant not found
     * @throws ValidationException if new name already exists
     */
    public Tenant updateTenant(UUID tenantId, String name, String description, Boolean isActive) {
        log.info("Updating tenant: {}", tenantId);
        
        Tenant tenant = getTenantById(tenantId);
        
        // Update name if provided and different
        if (name != null && !name.equals(tenant.getName())) {
            // Check if new name already exists
            if (tenantRepository.existsByName(name)) {
                throw new ValidationException("Tenant name already exists: " + name);
            }
            tenant.setName(name);
        }
        
        // Update description if provided
        if (description != null) {
            tenant.setDescription(description);
        }
        
        // Update active status if provided
        if (isActive != null) {
            tenant.setIsActive(isActive);
        }
        
        Tenant updatedTenant = tenantRepository.save(tenant);
        log.info("Tenant updated successfully: {}", tenantId);
        
        return updatedTenant;
    }

    /**
     * Delete tenant (soft delete by deactivating)
     * 
     * @param tenantId tenant ID
     * @throws ResourceNotFoundException if tenant not found
     */
    public void deleteTenant(UUID tenantId) {
        log.info("Deleting (deactivating) tenant: {}", tenantId);
        
        Tenant tenant = getTenantById(tenantId);
        tenant.setIsActive(false);
        
        tenantRepository.save(tenant);
        log.info("Tenant deactivated successfully: {}", tenantId);
    }

    /**
     * Hard delete tenant (permanently remove from database)
     * Use with caution - this will affect all users and sensors associated with the tenant
     * 
     * @param tenantId tenant ID
     * @throws ResourceNotFoundException if tenant not found
     */
    public void hardDeleteTenant(UUID tenantId) {
        log.warn("Hard deleting tenant: {}", tenantId);
        
        if (!tenantRepository.existsById(tenantId)) {
            throw new ResourceNotFoundException("Tenant not found with ID: " + tenantId);
        }
        
        tenantRepository.deleteById(tenantId);
        log.warn("Tenant permanently deleted: {}", tenantId);
    }

    /**
     * Activate tenant
     * 
     * @param tenantId tenant ID
     * @return updated tenant entity
     * @throws ResourceNotFoundException if tenant not found
     */
    public Tenant activateTenant(UUID tenantId) {
        log.info("Activating tenant: {}", tenantId);
        
        Tenant tenant = getTenantById(tenantId);
        tenant.setIsActive(true);
        
        Tenant activatedTenant = tenantRepository.save(tenant);
        log.info("Tenant activated successfully: {}", tenantId);
        
        return activatedTenant;
    }

    /**
     * Deactivate tenant
     * 
     * @param tenantId tenant ID
     * @return updated tenant entity
     * @throws ResourceNotFoundException if tenant not found
     */
    public Tenant deactivateTenant(UUID tenantId) {
        log.info("Deactivating tenant: {}", tenantId);
        
        Tenant tenant = getTenantById(tenantId);
        tenant.setIsActive(false);
        
        Tenant deactivatedTenant = tenantRepository.save(tenant);
        log.info("Tenant deactivated successfully: {}", tenantId);
        
        return deactivatedTenant;
    }

    /**
     * Get total tenant count
     * 
     * @return total number of tenants
     */
    @Transactional(readOnly = true)
    public long getTotalTenantCount() {
        return tenantRepository.count();
    }

    /**
     * Get active tenant count
     * 
     * @return number of active tenants
     */
    @Transactional(readOnly = true)
    public long getActiveTenantCount() {
        return tenantRepository.countByIsActiveTrue();
    }
}
