package org.example.gateway;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.client.discovery.EnableDiscoveryClient;

/**
 * API Gateway Application - Entry point for all client requests
 * 
 * This gateway provides:
 * - Routing to microservices
 * - JWT authentication and authorization
 * - Rate limiting with Redis
 * - Circuit breaker with Resilience4j
 * - CORS configuration
 * - Request/response logging
 * - Load balancing via Eureka
 */
@SpringBootApplication
@EnableDiscoveryClient
public class ApiGatewayApplication {

    public static void main(String[] args) {
        SpringApplication.run(ApiGatewayApplication.class, args);
    }
}
