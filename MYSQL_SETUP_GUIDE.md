# 📚 Library Management System - MySQL Setup Guide

## ✅ Complete Setup Instructions

### STEP 1: Install MySQL

#### Windows (XAMPP Recommended)
1. Download XAMPP from https://www.apachefriends.org/
2. Install XAMPP (includes MySQL + phpMyAdmin)
3. Start Apache & MySQL from XAMPP Control Panel
4. phpMyAdmin will be available at: `http://localhost/phpmyadmin`

#### macOS
```bash
brew install mysql
brew services start mysql
mysql_secure_installation
```

#### Linux
```bash
sudo apt-get install mysql-server
sudo mysql_secure_installation
```

---

### STEP 2: Create Database & Tables

#### Method 1: Using phpMyAdmin (Easiest for Beginners)

1. Open browser → `http://localhost/phpmyadmin`
2. Login (default: username: `root`, password: blank)
3. Click **"New"** to create database
4. Database name: `library_db`
5. Click **"Create"**
6. Select the new `library_db` database
7. Go to **"SQL"** tab
8. Copy-paste the entire `server/config/schema.sql` file
9. Click **"Go"** to execute

#### Method 2: Using MySQL Command Line

```bash
# 1. Open MySQL terminal
mysql -u root -p

# 2. Paste this entire script
CREATE DATABASE IF NOT EXISTS library_db;
USE library_db;

-- Users Table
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
);

-- Books Table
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
);

-- Issued Books Table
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
);

# Database ready! ✅

# 3. Exit MySQL
exit;
```

---

### STEP 3: Configure Backend

#### 3.1 Update `.env` File

File: `server/.env`

```
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=library_db
JWT_SECRET=your_jwt_secret_key_change_this_in_production
JWT_EXPIRE=7d
NODE_ENV=development
```

**Important Notes:**
- `DB_HOST`: localhost (for local MySQL)
- `DB_USER`: Usually `root`
- `DB_PASSWORD`: Leave blank if no password set (default XAMPP)
- `DB_NAME`: Must match database name (`library_db`)

#### 3.2 Install Dependencies

```bash
cd server
npm install
```

---

### STEP 4: Verify Database Connection

Run this test to verify everything is working:

```bash
npm run dev
```

If successful, you should see:
```
✅ MySQL Connected Successfully
✅ Server running on port 5000
🔗 Database: library_db
🌐 Environment: development
```

---

## 🚀 Quick Start Commands

### Terminal 1 - Start Backend Server
```bash
cd server
npm install
npm run dev

# Output:
# ✅ MySQL Connected Successfully
# ✅ Server running on port 5000
```

### Terminal 2 - Start Frontend (Optional)
```bash
cd client
npm install
npm start

# Opens at http://localhost:3000
```

---

## 📋 Database Schema Details

### Users Table
```sql
-- Stores user information
id              INT (Primary Key, Auto Increment)
name            VARCHAR(100)
email           VARCHAR(100) UNIQUE
password        VARCHAR(255) - bcryptjs hashed
role            ENUM('admin', 'student')
created_at      TIMESTAMP
updated_at      TIMESTAMP
```

### Books Table
```sql
-- Stores book information
id              INT (Primary Key)
title           VARCHAR(255)
author          VARCHAR(255)
category        VARCHAR(100)
description     TEXT
total_copies    INT
available_copies INT
isbn            VARCHAR(20) UNIQUE
published_year  INT
created_at      TIMESTAMP
updated_at      TIMESTAMP
```

### Issued Books Table
```sql
-- Tracks book issues and returns
id              INT (Primary Key)
user_id         INT (Foreign Key → users.id)
book_id         INT (Foreign Key → books.id)
issue_date      DATE
return_date     DATE
actual_return_date DATE
status          ENUM('issued', 'returned')
fine            DECIMAL(10,2)
notes           TEXT
created_at      TIMESTAMP
updated_at      TIMESTAMP
```

---

## 🧪 Test API Endpoints

### 1. Register a User
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Admin User",
    "email": "admin@library.com",
    "password": "password123",
    "role": "admin"
  }'
```

**Response:**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": 1,
    "name": "Admin User",
    "email": "admin@library.com",
    "role": "admin"
  }
}
```

### 2. Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@library.com",
    "password": "password123"
  }'
```

### 3. Add a Book (with Authentication)
```bash
curl -X POST http://localhost:5000/api/books \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "title": "The Great Gatsby",
    "author": "F. Scott Fitzgerald",
    "category": "Fiction",
    "total_copies": 5,
    "available_copies": 5,
    "isbn": "9780743273565",
    "published_year": 1925,
    "description": "A classic American novel"
  }'
```

### 4. Get All Books
```bash
curl http://localhost:5000/api/books
```

### 5. Issue a Book
```bash
curl -X POST http://localhost:5000/api/issues \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "user_id": 2,
    "book_id": 1,
    "return_date": "2026-05-12"
  }'
```

---

## 🛠️ Troubleshooting

### Issue 1: "MySQL Connection Error"
```
❌ Error: connect ECONNREFUSED 127.0.0.1:3306
```

**Solutions:**
1. Make sure MySQL server is running
   - XAMPP: Click "Start" next to MySQL
   - Command: `mysql -u root -p`
2. Check `.env` file for correct credentials
3. Verify port 3306 is not blocked by firewall

### Issue 2: "Database Does Not Exist"
```
❌ Error: Unknown database 'library_db'
```

**Solution:**
- Create database using phpMyAdmin or SQL command (see STEP 2)

### Issue 3: "Access Denied for User"
```
❌ Error: Access denied for user 'root'@'localhost'
```

**Solution:**
- Check DB_USER and DB_PASSWORD in `.env`
- For XAMPP, password is usually blank
- Test: `mysql -u root` (without -p if no password)

### Issue 4: Port 5000 Already in Use
```
❌ Error: listen EADDRINUSE :::5000
```

**Solution:**
- Change PORT in `.env` to 5001, 5002, etc.
- Or kill process: `lsof -ti:5000 | xargs kill -9` (Linux/Mac)

---

## 📊 Sample Data Insertion

### Add Sample Users
```sql
INSERT INTO users (name, email, password, role) VALUES
('Admin User', 'admin@library.com', 'hashed_password', 'admin'),
('John Doe', 'john@library.com', 'hashed_password', 'student'),
('Jane Smith', 'jane@library.com', 'hashed_password', 'student');
```

### Add Sample Books
```sql
INSERT INTO books (title, author, category, total_copies, available_copies, isbn, published_year) VALUES
('The Great Gatsby', 'F. Scott Fitzgerald', 'Fiction', 5, 5, '9780743273565', 1925),
('To Kill a Mockingbird', 'Harper Lee', 'Fiction', 3, 3, '9780061120084', 1960),
('1984', 'George Orwell', 'Fiction', 4, 4, '9780451524935', 1949),
('The Catcher in the Rye', 'J.D. Salinger', 'Fiction', 2, 2, '9780316769174', 1951);
```

---

## ✨ Key Features Implemented

✅ MySQL Database with proper schema  
✅ JWT Authentication  
✅ Role-based Access Control (Admin/Student)  
✅ Complete Book Management (CRUD)  
✅ Book Issue/Return System  
✅ Fine Calculation for Late Returns  
✅ User Management  
✅ Search & Filter Functionality  
✅ Error Handling  
✅ Connection Pooling for Performance  

---

## 📚 Useful MySQL Commands

### Connect to MySQL
```bash
mysql -u root -p
```

### View Databases
```sql
SHOW DATABASES;
```

### Select Database
```sql
USE library_db;
```

### View Tables
```sql
SHOW TABLES;
```

### View Table Structure
```sql
DESC users;
DESC books;
DESC issued_books;
```

### View Data
```sql
SELECT * FROM users;
SELECT * FROM books;
SELECT * FROM issued_books;
```

### Clear Data (Be Careful!)
```sql
DELETE FROM issued_books;
DELETE FROM books;
DELETE FROM users;
```

### Drop Database (Be Very Careful!)
```sql
DROP DATABASE library_db;
```

---

## 🔗 Useful Resources

- [MySQL Official Documentation](https://dev.mysql.com/doc/)
- [XAMPP Installation](https://www.apachefriends.org/)
- [PhpMyAdmin Guide](https://www.phpmyadmin.net/)
- [MySQL2/Promise Documentation](https://github.com/sidorares/node-mysql2)
- [Express.js Guide](https://expressjs.com/)
- [JWT Authentication](https://jwt.io/)

---

## 🎉 You're All Set!

Your Library Management System is now:
✅ Connected to MySQL
✅ Ready for development
✅ Secured with JWT Authentication
✅ Ready to serve API requests

Happy coding! 🚀

---

**Last Updated:** April 12, 2026  
**Version:** 1.0.0 - MySQL Edition
