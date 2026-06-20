package org.example.common.event;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.io.Serializable;
import java.time.Instant;
import java.util.Map;

/**
 * Event for anomaly detection results
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AnomalyEvent implements Serializable {
    private static final long serialVersionUID = 1L;

    private Long tenantId;
    private Long sensorId;
    private String sensorName;
    private String sensorLocation;
    private Instant detectedAt;
    private String anomalyType;
    private Double severity;
    private Double anomalyScore;
    private Double actualValue;
    private Double expectedValue;
    private String detectionMethod;
    private Map<String, Object> metadata;
}
