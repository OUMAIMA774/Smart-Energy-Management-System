package org.example.gateway.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;
import java.util.HashMap;
import java.util.Map;

/**
 * Fallback Controller
 * Provides fallback responses when services are unavailable
 */
@RestController
@RequestMapping("/fallback")
public class FallbackController {

    @GetMapping("/auth")
    public ResponseEntity<Map<String, Object>> authFallback() {
        return createFallbackResponse("Auth Service", "Authentication service is temporarily unavailable. Please try again later.");
    }

    @GetMapping("/ingestion")
    public ResponseEntity<Map<String, Object>> ingestionFallback() {
        return createFallbackResponse("Ingestion Service", "Data ingestion service is temporarily unavailable. Your data will be queued and processed when the service is restored.");
    }

    @GetMapping("/analytics")
    public ResponseEntity<Map<String, Object>> analyticsFallback() {
        return createFallbackResponse("Analytics Service", "Analytics service is temporarily unavailable. Please try again later.");
    }

    @GetMapping("/alerts")
    public ResponseEntity<Map<String, Object>> alertsFallback() {
        return createFallbackResponse("Alert Service", "Alert service is temporarily unavailable. Please try again later.");
    }

    private ResponseEntity<Map<String, Object>> createFallbackResponse(String serviceName, String message) {
        Map<String, Object> response = new HashMap<>();
        response.put("error", "Service Unavailable");
        response.put("service", serviceName);
        response.put("message", message);
        response.put("timestamp", Instant.now().toString());
        response.put("status", HttpStatus.SERVICE_UNAVAILABLE.value());
        
        return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body(response);
    }
}
