-- ============================================
-- Library Management System - Additional Tables
-- Features: Reviews, Ratings, Reservations, Analytics
-- ============================================

USE library_db;

-- ============================================
-- Table 4: Book Reviews & Ratings
-- ============================================
CREATE TABLE IF NOT EXISTS book_reviews (
  id INT AUTO_INCREMENT PRIMARY KEY,
  book_id INT NOT NULL,
  user_id INT NOT NULL,
  rating INT CHECK (rating >= 1 AND rating <= 5),
  review_text TEXT,
  helpful_count INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE KEY unique_user_rating (book_id, user_id),
  INDEX idx_book_id (book_id),
  INDEX idx_user_id (user_id),
  INDEX idx_rating (rating),
  INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- Table 5: Book Reservations
-- ============================================
CREATE TABLE IF NOT EXISTS book_reservations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  book_id INT NOT NULL,
  user_id INT NOT NULL,
  reservation_date DATETIME NOT NULL,
  estimated_availability_date DATE,
  status ENUM('pending', 'ready', 'cancelled', 'expired') DEFAULT 'pending',
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_book_id (book_id),
  INDEX idx_user_id (user_id),
  INDEX idx_status (status),
  INDEX idx_reservation_date (reservation_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- Table 6: Email Logs (for tracking)
-- ============================================
CREATE TABLE IF NOT EXISTS email_logs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  email_to VARCHAR(255) NOT NULL,
  subject VARCHAR(255) NOT NULL,
  email_type ENUM('booking_confirmation', 'due_reminder', 'return_confirmation', 'fine_notification', 'reservation_ready', 'book_alert') DEFAULT 'booking_confirmation',
  status ENUM('sent', 'pending', 'failed') DEFAULT 'pending',
  error_message TEXT,
  sent_at TIMESTAMP NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_user_id (user_id),
  INDEX idx_email_type (email_type),
  INDEX idx_status (status),
  INDEX idx_sent_at (sent_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- Views for Analytics
-- ============================================

-- View: Top Rated Books
CREATE OR REPLACE VIEW top_rated_books AS
SELECT 
  b.id,
  b.title,
  b.author,
  ROUND(AVG(br.rating), 2) as average_rating,
  COUNT(br.id) as review_count,
  SUM(CASE WHEN br.rating >= 4 THEN 1 ELSE 0 END) as positive_reviews
FROM books b
LEFT JOIN book_reviews br ON b.id = br.book_id
GROUP BY b.id
HAVING review_count > 0
ORDER BY average_rating DESC;

-- View: Most Borrowed Books
CREATE OR REPLACE VIEW most_borrowed_books AS
SELECT 
  b.id,
  b.title,
  b.author,
  COUNT(ib.id) as borrow_count,
  SUM(CASE WHEN ib.status = 'returned' THEN 1 ELSE 0 END) as return_count,
  SUM(CASE WHEN ib.status = 'issued' THEN 1 ELSE 0 END) as currently_issued
FROM books b
LEFT JOIN issued_books ib ON b.id = ib.book_id
GROUP BY b.id
ORDER BY borrow_count DESC;

-- View: User Activity Summary
CREATE OR REPLACE VIEW user_activity AS
SELECT 
  u.id,
  u.name,
  u.email,
  COUNT(DISTINCT ib.id) as total_borrowed,
  SUM(CASE WHEN ib.status = 'issued' THEN 1 ELSE 0 END) as currently_borrowed,
  SUM(CASE WHEN ib.status = 'returned' THEN 1 ELSE 0 END) as total_returned,
  COALESCE(SUM(ib.fine), 0) as total_fine,
  COUNT(DISTINCT br.id) as total_reviews
FROM users u
LEFT JOIN issued_books ib ON u.id = ib.user_id
LEFT JOIN book_reviews br ON u.id = br.user_id
WHERE u.role = 'student'
GROUP BY u.id;

-- View: Library Statistics
CREATE OR REPLACE VIEW library_statistics AS
SELECT 
  (SELECT COUNT(*) FROM books) as total_books,
  (SELECT SUM(total_copies) FROM books) as total_copies,
  (SELECT SUM(available_copies) FROM books) as total_available,
  (SELECT COUNT(*) FROM users WHERE role = 'student') as total_students,
  (SELECT COUNT(*) FROM issued_books WHERE status = 'issued') as active_issues,
  (SELECT COUNT(DISTINCT book_id) FROM book_reservations WHERE status IN ('pending', 'ready')) as active_reservations,
  (SELECT COALESCE(SUM(fine), 0) FROM issued_books WHERE status = 'issued') as pending_fines;

-- ============================================
-- Sample Data for Reviews & Reservations
-- ============================================

-- Sample Reviews and Ratings
INSERT INTO book_reviews (book_id, user_id, rating, review_text) VALUES
(1, 2, 5, 'An absolutely masterpiece! The characters are well-developed and the story is captivating.'),
(1, 3, 4, 'Great book with an interesting plot. Highly recommended!'),
(2, 2, 5, 'A classic that everyone should read. Powerful and moving.'),
(3, 4, 5, 'Dystopian perfection. One of the best books I have ever read.'),
(4, 2, 4, 'Good coming-of-age story with relatable characters.'),
(5, 3, 5, 'Pride and Prejudice is timeless. Austen is brilliant.'),
(6, 4, 4, 'The Hobbit is an epic adventure!'),
(7, 2, 5, 'Foundation by Asimov is mind-blowing. A must-read for sci-fi fans.');

-- Sample Reservations
INSERT INTO book_reservations (book_id, user_id, reservation_date, estimated_availability_date, status) VALUES
(6, 4, NOW(), DATE_ADD(CURDATE(), INTERVAL 5 DAY), 'pending'),
(7, 3, NOW(), DATE_ADD(CURDATE(), INTERVAL 3 DAY), 'pending'),
(8, 2, NOW(), DATE_ADD(CURDATE(), INTERVAL 7 DAY), 'pending');
