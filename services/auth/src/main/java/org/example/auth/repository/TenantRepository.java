package org.example.auth.repository;

import org.example.auth.entity.Tenant;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

/**
 * Repository for Tenant entity
 */
@Repository
public interface TenantRepository extends JpaRepository<Tenant, UUID> {

    /**
     * Find tenant by name
     */
    Optional<Tenant> findByName(String name);

    /**
     * Check if tenant exists by name
     */
    boolean existsByName(String name);

    /**
     * Find all active tenants with pagination
     */
    Page<Tenant> findByIsActiveTrue(Pageable pageable);

    /**
     * Find tenants by active status with pagination
     */
    Page<Tenant> findByIsActive(Boolean isActive, Pageable pageable);

    /**
     * Search tenants by name containing (case-insensitive) with pagination
     */
    @Query("SELECT t FROM Tenant t WHERE LOWER(t.name) LIKE LOWER(CONCAT('%', :searchTerm, '%'))")
    Page<Tenant> searchByName(@Param("searchTerm") String searchTerm, Pageable pageable);

    /**
     * Count active tenants
     */
    long countByIsActiveTrue();
}
