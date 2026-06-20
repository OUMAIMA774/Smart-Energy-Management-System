package org.example.auth.dto;

import com.fasterxml.jackson.annotation.JsonFormat;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.example.common.enums.SensorStatus;
import org.example.common.enums.SensorType;

import java.time.LocalDateTime;
import java.util.Map;
import java.util.UUID;

/**
 * DTO for sensor information (response)
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SensorDTO {
    
    private UUID id;
    
    private String sensorId;
    
    private UUID tenantId;
    
    private String tenantName;
    
    private SensorType type;
    
    private SensorStatus status;
    
    private String location;
    
    private Map<String, Object> metadata;
    
    @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss")
    private LocalDateTime createdAt;
    
    @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss")
    private LocalDateTime updatedAt;
    
    private String createdBy;
    
    private String lastModifiedBy;
}
