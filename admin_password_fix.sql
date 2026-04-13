-- Fix admin password to: password123
-- Hash: $2a$10$JVBxgkjJCXt0aJvHR8mqLOsZH6b4kEncpG/zs8YkC0I9k5pnZEGrS

UPDATE users 
SET password = '$2a$10$JVBxgkjJCXt0aJvHR8mqLOsZH6b4kEncpG/zs8YkC0I9k5pnZEGrS' 
WHERE email = 'admin@library.com';

-- Verify
SELECT id, email, password FROM users WHERE email = 'admin@library.com';
