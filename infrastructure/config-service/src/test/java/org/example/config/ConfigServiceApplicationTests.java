package org.example.config;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

@SpringBootTest
@ActiveProfiles("dev")
class ConfigServiceApplicationTests {

    @Test
    void contextLoads() {
        // Test that Spring context loads successfully
    }
}
