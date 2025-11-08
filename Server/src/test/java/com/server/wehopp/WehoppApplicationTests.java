package com.server.wehopp;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.ApplicationContext;
import org.springframework.test.context.TestPropertySource;
import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@TestPropertySource(properties = {
    "spring.datasource.url=jdbc:h2:mem:testdb",
    "spring.datasource.driver-class-name=org.h2.Driver",
    "spring.jpa.hibernate.ddl-auto=create-drop"
})
class WehoppApplicationTests {

    @Autowired
    private ApplicationContext applicationContext;

    @Test
    void contextLoads() {
        assertNotNull(applicationContext, "Application context should load successfully");
    }

    @Test
    void mainApplicationBeanExists() {
        assertNotNull(applicationContext.getBean(WehoppApplication.class),
            "WehoppApplication bean should exist in context");
    }

    @Test
    void applicationContextContainsBeans() {
        assertTrue(applicationContext.getBeanDefinitionCount() > 0,
            "Application context should contain beans");
    }
}