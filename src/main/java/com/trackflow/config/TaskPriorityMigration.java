package com.trackflow.config;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

@Component
public class TaskPriorityMigration implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(TaskPriorityMigration.class);

    private final JdbcTemplate jdbcTemplate;

    public TaskPriorityMigration(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @Override
    public void run(ApplicationArguments args) {
        int updated = jdbcTemplate.update(
                "UPDATE tasks SET priority = 'HIGH' WHERE priority = 'URGENT'");
        if (updated > 0) {
            log.info("Changed {} URGENT task(s) to HIGH", updated);
        }
    }
}
