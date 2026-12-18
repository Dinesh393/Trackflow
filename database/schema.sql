-- TrackFlow database schema
-- MySQL 8.0+
-- Creates the core tables in dependency order.
-- Run this script after selecting your database.

CREATE TABLE IF NOT EXISTS users (
    user_id INT NOT NULL AUTO_INCREMENT,
    account_status BIT(1) NOT NULL,
    created_at DATETIME(6) DEFAULT NULL,
    email VARCHAR(255) NOT NULL,
    first_name VARCHAR(255) NOT NULL,
    job_title VARCHAR(255) DEFAULT NULL,
    last_name VARCHAR(255) NOT NULL,
    organization VARCHAR(255) DEFAULT NULL,
    password VARCHAR(255) NOT NULL,
    phone VARCHAR(255) DEFAULT NULL,
    updated_at DATETIME(6) DEFAULT NULL,
    user_type VARCHAR(255) NOT NULL,
    PRIMARY KEY (user_id),
    UNIQUE KEY uk_users_email (email)
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_0900_ai_ci;


CREATE TABLE IF NOT EXISTS workspaces (
    workspace_id INT NOT NULL AUTO_INCREMENT,
    created_at DATETIME(6) DEFAULT NULL,
    description VARCHAR(255) DEFAULT NULL,
    updated_at DATETIME(6) DEFAULT NULL,
    workspace_name VARCHAR(255) NOT NULL,
    workspace_type VARCHAR(255) NOT NULL,
    user_id INT NOT NULL,
    PRIMARY KEY (workspace_id),
    KEY idx_workspaces_user_id (user_id),
    CONSTRAINT fk_workspaces_user
        FOREIGN KEY (user_id) REFERENCES users (user_id)
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_0900_ai_ci;


CREATE TABLE IF NOT EXISTS projects (
    project_id INT NOT NULL AUTO_INCREMENT,
    created_at DATETIME(6) DEFAULT NULL,
    description VARCHAR(255) DEFAULT NULL,
    due_date DATE DEFAULT NULL,
    project_name VARCHAR(255) NOT NULL,
    start_date DATE DEFAULT NULL,
    status ENUM('COMPLETED', 'IN_PROGRESS', 'NOT_STARTED', 'ON_HOLD') NOT NULL,
    updated_at DATETIME(6) DEFAULT NULL,
    workspace_id INT NOT NULL,
    PRIMARY KEY (project_id),
    KEY idx_projects_workspace_id (workspace_id),
    CONSTRAINT fk_projects_workspace
        FOREIGN KEY (workspace_id) REFERENCES workspaces (workspace_id)
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_0900_ai_ci;


CREATE TABLE IF NOT EXISTS tasks (
    task_id INT NOT NULL AUTO_INCREMENT,
    description VARCHAR(255) DEFAULT NULL,
    task_title VARCHAR(255) NOT NULL,
    project_id INT DEFAULT NULL,
    workspace_id INT NOT NULL,
    PRIMARY KEY (task_id),
    KEY idx_tasks_project_id (project_id),
    KEY idx_tasks_workspace_id (workspace_id),
    CONSTRAINT fk_tasks_project
        FOREIGN KEY (project_id) REFERENCES projects (project_id),
    CONSTRAINT fk_tasks_workspace
        FOREIGN KEY (workspace_id) REFERENCES workspaces (workspace_id)
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_0900_ai_ci;


CREATE TABLE IF NOT EXISTS activities (
    activity_id INT NOT NULL AUTO_INCREMENT,
    activity_date DATE NOT NULL,
    created_at DATETIME(6) DEFAULT NULL,
    description TEXT,
    next_steps TEXT,
    notes TEXT,
    title VARCHAR(255) NOT NULL,
    updated_at DATETIME(6) DEFAULT NULL,
    project_id INT DEFAULT NULL,
    task_id INT DEFAULT NULL,
    workspace_id INT NOT NULL,
    PRIMARY KEY (activity_id),
    KEY idx_activities_project_id (project_id),
    KEY idx_activities_task_id (task_id),
    KEY idx_activities_workspace_id (workspace_id),
    CONSTRAINT fk_activities_project
        FOREIGN KEY (project_id) REFERENCES projects (project_id),
    CONSTRAINT fk_activities_task
        FOREIGN KEY (task_id) REFERENCES tasks (task_id),
    CONSTRAINT fk_activities_workspace
        FOREIGN KEY (workspace_id) REFERENCES workspaces (workspace_id)
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_0900_ai_ci;
