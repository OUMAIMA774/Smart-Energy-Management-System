package org.example.config;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.config.server.EnableConfigServer;

/**
 * Config Service Application - Centralized Configuration Management for SEMS
 * 
 * This service provides centralized configuration management for all microservices.
 * Features:
 * - Git-backed configuration repository
 * - Environment-specific configurations (dev, prod)
 * - Encryption/decryption of sensitive properties
 * - Dynamic configuration refresh without restart
 * - Service registration with Eureka
 */
@SpringBootApplication
@EnableConfigServer
public class ConfigServiceApplication {

    public static void main(String[] args) {
        SpringApplication.run(ConfigServiceApplication.class, args);
    }
}
