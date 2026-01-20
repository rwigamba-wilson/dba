-- Create database
CREATE DATABASE IF NOT EXISTS auth_db;
USE auth_db;

-- Create users table
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(255) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role ENUM('user', 'manager', 'admin') DEFAULT 'user',
  department VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Create an index on username for faster lookups
CREATE INDEX idx_username ON users(username);

-- Sample data (optional - remove if not needed)
-- INSERT INTO users (username, password, role, department) VALUES
-- ('admin', '$2b$10$...', 'admin', 'IT'),
-- ('manager1', '$2b$10$...', 'manager', 'HR'),
-- ('user1', '$2b$10$...', 'user', 'Sales');
