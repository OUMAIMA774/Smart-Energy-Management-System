package org.example.auth.entity;

import jakarta.persistence.*;
import lombok.*;
import org.example.common.enums.SensorStatus;
import org.example.common.enums.SensorType;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.LocalDateTime;
import java.util.Map;
import java.util.UUID;

/**
 * Sensor Entity
 * 
 * Represents sensor metadata in the authentication service.
 * Sensors belong to tenants and store configuration/metadata only.
 * Actual sensor readings are stored in the Ingestion Service.
 */
@Entity
@Table(name = "sensors", indexes = {
    @Index(name = "idx_sensor_sensor_id", columnList = "sensor_id"),
    @Index(name = "idx_sensor_tenant", columnList = "tenant_id"),
    @Index(name = "idx_sensor_type", columnList = "type"),
    @Index(name = "idx_sensor_status", columnList = "status")
}, uniqueConstraints = {
    @UniqueConstraint(name = "uk_sensor_id", columnNames = "sensor_id")
})
@EntityListeners(AuditingEntityListener.class)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Sensor {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "id", updatable = false, nullable = false)
    private UUID id;

    @Column(name = "sensor_id", nullable = false, unique = true, length = 50)
    private String sensorId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "tenant_id", nullable = false, foreignKey = @ForeignKey(name = "fk_sensor_tenant"))
    private Tenant tenant;

    @Enumerated(EnumType.STRING)
    @Column(name = "type", nullable = false, length = 50)
    private SensorType type;

    @Column(name = "location", length = 255)
    private String location;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 20)
    @Builder.Default
    private SensorStatus status = SensorStatus.ACTIVE;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "metadata", columnDefinition = "jsonb")
    private Map<String, Object> metadata;

    @CreatedDate
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @LastModifiedDate
    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof Sensor)) return false;
        Sensor sensor = (Sensor) o;
        return id != null && id.equals(sensor.getId());
    }

    @Override
    public int hashCode() {
        return getClass().hashCode();
    }
}
