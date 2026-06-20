package org.example.common.event;

import com.fasterxml.jackson.annotation.JsonFormat;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

/**
 * Event representing a detected energy consumption anomaly.
 * Published to Kafka topic 'anomalies' for consumption by Alert Service.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AnomalyEvent implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * Unique identifier for the anomaly.
     */
    private String anomalyId;

    /**
     * Tenant identifier.
     */
    private UUID tenantId;

    /**
     * Sensor identifier where anomaly was detected.
     */
    private String sensorId;

    /**
     * Timestamp when the anomaly was detected.
     */
    @JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "yyyy-MM-dd'T'HH:mm:ss.SSS'Z'", timezone = "UTC")
    private Instant detectedAt;

    /**
     * Actual sensor reading value that triggered the anomaly (kWh).
     */
    private BigDecimal actualValue;

    /**
     * Expected baseline value based on historical patterns (kWh).
     */
    private BigDecimal baselineValue;

    /**
     * Absolute deviation from baseline (kWh).
     */
    private BigDecimal deviation;

    /**
     * Z-score indicating how many standard deviations away from the mean.
     */
    private BigDecimal zScore;

    /**
     * Severity level of the anomaly.
     */
    private String severity;

    /**
     * Type of anomaly detected.
     */
    private String type;

    /**
     * Human-readable description of the anomaly.
     */
    private String description;

    /**
     * Number of days used to calculate the baseline.
     */
    private Integer baselineDays;

    /**
     * Confidence score of the anomaly detection (0-1).
     */
    private BigDecimal confidence;

    /**
     * Timestamp when the event was published.
     */
    @JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "yyyy-MM-dd'T'HH:mm:ss.SSS'Z'", timezone = "UTC")
    private Instant publishedAt;
}
