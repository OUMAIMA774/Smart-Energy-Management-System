package org.example.auth.dto;

import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.example.common.enums.SensorStatus;
import org.example.common.enums.SensorType;

import java.util.Map;

/**
 * Request DTO for updating sensor information
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UpdateSensorRequest {
    
    private SensorType type;
    
    private SensorStatus status;
    
    @Size(max = 255, message = "Location must not exceed 255 characters")
    private String location;
    
    private Map<String, Object> metadata;
}
