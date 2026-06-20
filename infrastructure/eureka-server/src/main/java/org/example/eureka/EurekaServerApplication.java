package org.example.eureka;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.netflix.eureka.server.EnableEurekaServer;

/**
 * Eureka Server Application - Service Discovery for SEMS
 * 
 * This server acts as a service registry where all microservices register themselves
 * and discover other services. It provides:
 * - Service registration and health monitoring
 * - Service discovery for inter-service communication
 * - Load balancing information
 * - Fault tolerance through service replication awareness
 */
@SpringBootApplication
@EnableEurekaServer
public class EurekaServerApplication {

    public static void main(String[] args) {
        SpringApplication.run(EurekaServerApplication.class, args);
    }
}
