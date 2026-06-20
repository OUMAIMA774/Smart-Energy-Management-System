package org.example.auth.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Request DTO for creating a new tenant
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CreateTenantRequest {
    
    @NotBlank(message = "Tenant name is required")
    @Size(min = 3, max = 100, message = "Tenant name must be between 3 and 100 characters")
    private String name;
    
    @Size(max = 500, message = "Description must not exceed 500 characters")
    private String description;
    
    @Builder.Default
    private Boolean isActive = true;
}
