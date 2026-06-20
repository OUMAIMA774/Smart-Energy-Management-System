package org.example.common.event;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.io.Serializable;
import java.time.Instant;
import java.util.Map;

/**
 * Event for raw sensor data
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SensorDataEvent implements Serializable {
    private static final long serialVersionUID = 1L;

    private Long tenantId;
    private Long sensorId;
    private String sensorName;
    private String sensorType;
    private String location;
    private Instant timestamp;
    private Double value;
    private String unit;
    private Map<String, Object> metadata;
}
