package org.example.auth;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cache.annotation.EnableCaching;
import org.springframework.cloud.client.discovery.EnableDiscoveryClient;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;

/**
 * Auth Service Application
 * 
 * Manages authentication, authorization, users, tenants, and sensor metadata.
 * 
 * Features:
 * - JWT authentication with RSA-256
 * - User and tenant management
 * - Role-based access control (ADMIN, MANAGER, ANALYST, VIEWER)
 * - Sensor metadata management
 * - Redis caching for sessions and sensor data
 * - Service discovery with Eureka
 * 
 * @author Smart Energy Management System
 */
@SpringBootApplication
@EnableDiscoveryClient
@EnableCaching
@EnableJpaAuditing
public class AuthServiceApplication {

    public static void main(String[] args) {
        SpringApplication.run(AuthServiceApplication.class, args);
    }
}
