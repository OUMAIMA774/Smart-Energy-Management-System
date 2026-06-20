package org.example.common.dto;

import com.fasterxml.jackson.annotation.JsonFormat;
import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.util.Map;

/**
 * DTO for sensor data readings
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SensorDataDTO {
    
    @NotBlank(message = "Sensor ID is required")
    private String sensorId;
    
    @NotNull(message = "Timestamp is required")
    @JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "yyyy-MM-dd'T'HH:mm:ss'Z'", timezone = "UTC")
    private Instant timestamp;
    
    @NotNull(message = "Value is required")
    private Double value;
    
    @NotBlank(message = "Unit is required")
    private String unit;
    
    private Map<String, String> metadata;
}
