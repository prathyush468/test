CREATE DATABASE IF NOT EXISTS library_db;
USE library_db;

CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('student', 'staff', 'admin') DEFAULT 'student'
);

CREATE TABLE IF NOT EXISTS books (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    author VARCHAR(255) NOT NULL,
    status ENUM('available', 'issued', 'reserved') DEFAULT 'available',
    issue_date DATE NULL,
    due_date DATE NULL
);

CREATE TABLE IF NOT EXISTS reservations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    book_id INT,
    reservation_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS history (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    book_title VARCHAR(255) NOT NULL,
    issue_date DATE NOT NULL,
    return_date DATE,
    fine DECIMAL(10, 2) DEFAULT 0.00,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Insert default admin, staff, and student accounts
-- Passwords are set to 'password' using bcrypt algorithm with salt rounds 10.
INSERT INTO users (name, password, role) VALUES 
('admin', '$2a$10$wN9iL.h.nS/jA0j.B2aB7O8XInS.R5Y2P2b/TExoUOfqRyZcTzFGO', 'admin'),
('staff', '$2a$10$wN9iL.h.nS/jA0j.B2aB7O8XInS.R5Y2P2b/TExoUOfqRyZcTzFGO', 'staff'),
('student', '$2a$10$wN9iL.h.nS/jA0j.B2aB7O8XInS.R5Y2P2b/TExoUOfqRyZcTzFGO', 'student');

-- Sample books
INSERT INTO books (title, author) VALUES 
('Clean Code', 'Robert C. Martin'),
('Design Patterns', 'Erich Gamma'),
('The Pragmatic Programmer', 'Andrew Hunt');
