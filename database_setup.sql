-- ============================================
-- Library Management System - Complete Schema
-- Database: MySQL
-- Created: April 12, 2026
-- ============================================

-- Create Database
CREATE DATABASE IF NOT EXISTS library_db;
USE library_db;

-- ============================================
-- Table 1: Users
-- ============================================
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role ENUM('admin', 'student') DEFAULT 'student',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_email (email),
  INDEX idx_role (role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- Table 2: Books
-- ============================================
CREATE TABLE IF NOT EXISTS books (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  author VARCHAR(255) NOT NULL,
  category VARCHAR(100) NOT NULL,
  description TEXT,
  total_copies INT NOT NULL DEFAULT 1,
  available_copies INT NOT NULL DEFAULT 1,
  isbn VARCHAR(20) UNIQUE,
  published_year INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_title (title),
  INDEX idx_author (author),
  INDEX idx_category (category),
  INDEX idx_isbn (isbn)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- Table 3: Issued Books
-- ============================================
CREATE TABLE IF NOT EXISTS issued_books (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  book_id INT NOT NULL,
  issue_date DATE NOT NULL,
  return_date DATE NOT NULL,
  actual_return_date DATE,
  status ENUM('issued', 'returned') DEFAULT 'issued',
  fine DECIMAL(10, 2) DEFAULT 0.00,
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE,
  INDEX idx_user_id (user_id),
  INDEX idx_book_id (book_id),
  INDEX idx_status (status),
  INDEX idx_issue_date (issue_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- Sample Data (Optional - Remove in Production)
-- ============================================

-- Sample Users
INSERT INTO users (name, email, password, role) VALUES
('Admin User', 'admin@library.com', '$2a$10$YIZqlKxEKPkYEj.5Vj0AcO1qO7r5vWcHvEPTH5P8e0ZZa7K0eYWGq', 'admin'),
('John Doe', 'john@library.com', '$2a$10$YIZqlKxEKPkYEj.5Vj0AcO1qO7r5vWcHvEPTH5P8e0ZZa7K0eYWGq', 'student'),
('Jane Smith', 'jane@library.com', '$2a$10$YIZqlKxEKPkYEj.5Vj0AcO1qO7r5vWcHvEPTH5P8e0ZZa7K0eYWGq', 'student'),
('Mike Johnson', 'mike@library.com', '$2a$10$YIZqlKxEKPkYEj.5Vj0AcO1qO7r5vWcHvEPTH5P8e0ZZa7K0eYWGq', 'student');

-- Sample Books
INSERT INTO books (title, author, category, description, total_copies, available_copies, isbn, published_year) VALUES
('The Great Gatsby', 'F. Scott Fitzgerald', 'Fiction', 'A classic American novel set in the Jazz Age', 5, 5, '9780743273565', 1925),
('To Kill a Mockingbird', 'Harper Lee', 'Fiction', 'An American classic about racial injustice', 3, 3, '9780061120084', 1960),
('1984', 'George Orwell', 'Dystopian', 'A dystopian masterpiece', 4, 4, '9780451524935', 1949),
('The Catcher in the Rye', 'J.D. Salinger', 'Fiction', 'A coming-of-age novel', 2, 2, '9780316769174', 1951),
('Pride and Prejudice', 'Jane Austen', 'Romance', 'A romantic and social commentary novel', 6, 6, '9780141040721', 1813),
('The Hobbit', 'J.R.R. Tolkien', 'Fantasy', 'A fantasy adventure novel', 4, 3, '9780547928227', 1937),
('Foundation', 'Isaac Asimov', 'Science Fiction', 'A science fiction epic', 3, 2, '9780553293357', 1951),
('Dune', 'Frank Herbert', 'Science Fiction', 'An epic science fiction novel', 2, 1, '9780441172719', 1965);

-- ============================================
-- Views (Optional - for reporting)
-- ============================================

-- View for book availability status
CREATE OR REPLACE VIEW book_status AS
SELECT 
  b.id,
  b.title,
  b.author,
  b.total_copies,
  b.available_copies,
  CASE 
    WHEN b.available_copies = 0 THEN 'Out of Stock'
    WHEN b.available_copies < 3 THEN 'Low Stock'
    ELSE 'Available'
  END AS status
FROM books b;

-- View for active issues
CREATE OR REPLACE VIEW active_issues AS
SELECT 
  ib.id,
  u.name as student_name,
  u.email as student_email,
  b.title as book_title,
  b.author as book_author,
  ib.issue_date,
  ib.return_date,
  DATEDIFF(CURDATE(), ib.return_date) as days_overdue
FROM issued_books ib
JOIN users u ON ib.user_id = u.id
JOIN books b ON ib.book_id = b.id
WHERE ib.status = 'issued';

-- ============================================
-- Stored Procedures (Optional)
-- ============================================

-- Calculate fine for overdue book
DELIMITER $$

CREATE PROCEDURE IF NOT EXISTS calculate_fine(
  IN issue_id INT,
  IN fine_per_day DECIMAL(10, 2)
)
BEGIN
  DECLARE days_overdue INT;
  DECLARE calculated_fine DECIMAL(10, 2);
  
  SELECT DATEDIFF(CURDATE(), return_date) INTO days_overdue
  FROM issued_books
  WHERE id = issue_id AND status = 'issued';
  
  IF days_overdue > 0 THEN
    SET calculated_fine = days_overdue * fine_per_day;
    UPDATE issued_books SET fine = calculated_fine WHERE id = issue_id;
  END IF;
END$$

DELIMITER ;

-- ============================================
-- Summary Statistics
-- ============================================
-- Total Users
SELECT COUNT(*) AS total_users FROM users;

-- Total Books
SELECT COUNT(*) AS total_books FROM books;

-- Total Copies
SELECT SUM(total_copies) AS total_copies_all_books FROM books;

-- Available Copies
SELECT SUM(available_copies) AS total_available_copies FROM books;

-- Active Issues
SELECT COUNT(*) AS active_issues FROM issued_books WHERE status = 'issued';

-- Returned Issues
SELECT COUNT(*) AS returned_issues FROM issued_books WHERE status = 'returned';

-- ============================================
-- Database Setup Complete ✅
-- ============================================
-- Connection Details:
-- Host: localhost
-- User: root
-- Password: (leave blank for XAMPP default)
-- Database: library_db
-- Port: 3306
-- ============================================
