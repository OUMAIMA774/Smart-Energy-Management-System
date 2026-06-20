package org.example.common.event;

import com.fasterxml.jackson.annotation.JsonFormat;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

/**
 * Kafka event representing a sensor data reading published to the sensor-data-raw topic.
 * <p>
 * This event is produced by the Ingestion Service after validating and persisting sensor readings
 * to TimescaleDB. It is consumed by the Analytics Service for real-time aggregation and anomaly detection.
 * </p>
 * <p>
 * Topic: sensor-data-raw<br>
 * Partitioning: By sensorId for ordered processing per sensor<br>
 * Serialization: JSON
 * </p>
 *
 * @see org.example.common.dto.SensorDataDTO
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SensorDataEvent {

    /**
     * Unique identifier for this event (matches SensorReading.id).
     */
    private Long id;

    /**
     * Tenant identifier for multi-tenant isolation.
     */
    private UUID tenantId;

    /**
     * Sensor identifier.
     */
    private String sensorId;

    /**
     * Timestamp when the reading was captured by the sensor.
     */
    @JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "yyyy-MM-dd'T'HH:mm:ss.SSS'Z'", timezone = "UTC")
    private Instant timestamp;

    /**
     * Energy consumption value (kWh).
     */
    private BigDecimal value;

    /**
     * Unit of measurement (e.g., "kWh").
     */
    private String unit;

    /**
     * Timestamp when this event was published to Kafka.
     */
    @JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "yyyy-MM-dd'T'HH:mm:ss.SSS'Z'", timezone = "UTC")
    private Instant publishedAt;

    /**
     * Sensor type (e.g., ELECTRICITY, GAS, WATER).
     */
    private String sensorType;

    /**
     * Sensor location/name for contextual information.
     */
    private String sensorName;
}
