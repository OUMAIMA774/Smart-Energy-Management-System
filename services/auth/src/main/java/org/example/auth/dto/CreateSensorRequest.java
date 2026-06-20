package org.example.auth.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.example.common.enums.SensorStatus;
import org.example.common.enums.SensorType;

import java.util.Map;
import java.util.UUID;

/**
 * Request DTO for creating a new sensor
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CreateSensorRequest {
    
    @NotBlank(message = "Sensor ID is required")
    @Size(min = 3, max = 50, message = "Sensor ID must be between 3 and 50 characters")
    private String sensorId;
    
    @NotNull(message = "Tenant ID is required")
    private UUID tenantId;
    
    @NotNull(message = "Sensor type is required")
    private SensorType type;
    
    @Builder.Default
    private SensorStatus status = SensorStatus.ACTIVE;
    
    @Size(max = 255, message = "Location must not exceed 255 characters")
    private String location;
    
    private Map<String, Object> metadata;
}
