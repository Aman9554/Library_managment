-- Create return tracking tables (skip column additions if they exist)
USE library_db;

-- Create book_damages table for detailed damage tracking
CREATE TABLE IF NOT EXISTS book_damages (
  id INT AUTO_INCREMENT PRIMARY KEY,
  issue_id INT NOT NULL,
  book_id INT NOT NULL,
  damage_type ENUM('torn_pages', 'broken_spine', 'water_damage', 'missing_pages', 'other') DEFAULT 'other',
  severity ENUM('minor', 'moderate', 'severe') DEFAULT 'minor',
  description TEXT,
  photo_url VARCHAR(255),
  damage_fine DECIMAL(10, 2) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (issue_id) REFERENCES issued_books(id) ON DELETE CASCADE,
  FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE,
  INDEX idx_issue_id (issue_id),
  INDEX idx_book_id (book_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Create return_collection table for tracking return process
CREATE TABLE IF NOT EXISTS return_collections (
  id INT AUTO_INCREMENT PRIMARY KEY,
  issue_id INT NOT NULL,
  book_id INT NOT NULL,
  user_id INT NOT NULL,
  return_date DATE NOT NULL,
  collection_date DATETIME,
  book_condition ENUM('good', 'fair', 'damaged') DEFAULT 'good',
  damage_description TEXT,
  collected_by INT,
  status ENUM('pending', 'collected', 'processed') DEFAULT 'pending',
  total_fine DECIMAL(10, 2) DEFAULT 0,
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (issue_id) REFERENCES issued_books(id) ON DELETE CASCADE,
  FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (collected_by) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_issue_id (issue_id),
  INDEX idx_status (status),
  INDEX idx_collection_date (collection_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- View for pending returns
DROP VIEW IF EXISTS pending_returns;
CREATE VIEW pending_returns AS
SELECT 
  ib.id as issue_id,
  u.id as user_id,
  u.name as student_name,
  u.email as student_email,
  b.id as book_id,
  b.title as book_title,
  b.author as book_author,
  ib.issue_date,
  ib.return_date,
  DATEDIFF(CURDATE(), ib.return_date) as days_overdue,
  CASE 
    WHEN DATEDIFF(CURDATE(), ib.return_date) > 0 THEN DATEDIFF(CURDATE(), ib.return_date) * 10
    ELSE 0
  END as calculated_fine
FROM issued_books ib
JOIN users u ON ib.user_id = u.id
JOIN books b ON ib.book_id = b.id
WHERE ib.status = 'issued'
ORDER BY ib.return_date ASC;

-- View for collected returns
DROP VIEW IF EXISTS collected_returns;
CREATE VIEW collected_returns AS
SELECT 
  rc.id,
  rc.issue_id,
  u.name as student_name,
  u.email as student_email,
  b.title as book_title,
  b.author as book_author,
  rc.return_date,
  rc.collection_date,
  rc.book_condition,
  rc.damage_description,
  COALESCE(a.name, 'Not collected') as collected_by_name,
  rc.total_fine,
  rc.status
FROM return_collections rc
JOIN users u ON rc.user_id = u.id
JOIN books b ON rc.book_id = b.id
LEFT JOIN users a ON rc.collected_by = a.id
ORDER BY rc.collection_date DESC;
