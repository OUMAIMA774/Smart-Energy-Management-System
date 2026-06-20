package org.example.auth.repository;

import org.example.auth.entity.Sensor;
import org.example.common.enums.SensorStatus;
import org.example.common.enums.SensorType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

/**
 * Repository for Sensor entity
 */
@Repository
public interface SensorRepository extends JpaRepository<Sensor, UUID> {

    /**
     * Find sensor by sensor ID (unique identifier)
     */
    Optional<Sensor> findBySensorId(String sensorId);

    /**
     * Check if sensor ID exists
     */
    boolean existsBySensorId(String sensorId);

    /**
     * Find sensors by tenant ID with pagination
     */
    @Query("SELECT s FROM Sensor s WHERE s.tenant.id = :tenantId")
    Page<Sensor> findByTenantId(@Param("tenantId") UUID tenantId, Pageable pageable);

    /**
     * Find sensors by tenant ID without pagination
     */
    @Query("SELECT s FROM Sensor s WHERE s.tenant.id = :tenantId")
    List<Sensor> findAllByTenantId(@Param("tenantId") UUID tenantId);

    /**
     * Find sensors by tenant ID and type
     */
    @Query("SELECT s FROM Sensor s WHERE s.tenant.id = :tenantId AND s.type = :type")
    List<Sensor> findByTenantIdAndType(@Param("tenantId") UUID tenantId, @Param("type") SensorType type);

    /**
     * Find sensors by tenant ID and status
     */
    @Query("SELECT s FROM Sensor s WHERE s.tenant.id = :tenantId AND s.status = :status")
    Page<Sensor> findByTenantIdAndStatus(@Param("tenantId") UUID tenantId, 
                                          @Param("status") SensorStatus status, 
                                          Pageable pageable);

    /**
     * Find sensors by type with pagination
     */
    Page<Sensor> findByType(SensorType type, Pageable pageable);

    /**
     * Find sensors by status with pagination
     */
    Page<Sensor> findByStatus(SensorStatus status, Pageable pageable);

    /**
     * Find active sensors by tenant ID
     */
    @Query("SELECT s FROM Sensor s WHERE s.tenant.id = :tenantId AND s.status = 'ACTIVE'")
    List<Sensor> findActiveSensorsByTenantId(@Param("tenantId") UUID tenantId);

    /**
     * Search sensors by sensor ID or location (case-insensitive)
     */
    @Query("SELECT s FROM Sensor s WHERE " +
           "LOWER(s.sensorId) LIKE LOWER(CONCAT('%', :searchTerm, '%')) OR " +
           "LOWER(s.location) LIKE LOWER(CONCAT('%', :searchTerm, '%'))")
    Page<Sensor> searchSensors(@Param("searchTerm") String searchTerm, Pageable pageable);

    /**
     * Search sensors within a tenant
     */
    @Query("SELECT s FROM Sensor s WHERE s.tenant.id = :tenantId AND (" +
           "LOWER(s.sensorId) LIKE LOWER(CONCAT('%', :searchTerm, '%')) OR " +
           "LOWER(s.location) LIKE LOWER(CONCAT('%', :searchTerm, '%')))")
    Page<Sensor> searchSensorsByTenantId(@Param("tenantId") UUID tenantId, 
                                          @Param("searchTerm") String searchTerm, 
                                          Pageable pageable);

    /**
     * Count sensors by tenant ID
     */
    @Query("SELECT COUNT(s) FROM Sensor s WHERE s.tenant.id = :tenantId")
    long countByTenantId(@Param("tenantId") UUID tenantId);

    /**
     * Count active sensors by tenant ID
     */
    @Query("SELECT COUNT(s) FROM Sensor s WHERE s.tenant.id = :tenantId AND s.status = 'ACTIVE'")
    long countActiveSensorsByTenantId(@Param("tenantId") UUID tenantId);

    /**
     * Count sensors by type
     */
    long countByType(SensorType type);
}
