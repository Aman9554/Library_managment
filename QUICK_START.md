# ⚡ Quick Start Guide - MySQL Version

## 🔥 5-Minute Setup

### Step 1: Install MySQL (XAMPP)
```
Download: https://www.apachefriends.org/
Install & Start MySQL from Control Panel
```

### Step 2: Create Database
```
Go to: http://localhost/phpmyadmin
1. Click "New"
2. Database name: library_db
3. Click "Create"
4. Select database → SQL tab
5. Copy-paste all contents from "database_setup.sql"
6. Click "Go"
```

### Step 3: Install & Run Backend
```bash
cd server
npm install
npm run dev
```

**Expected Output:**
```
✅ MySQL Connected Successfully
✅ Server running on port 5000
```

### Step 4: Test API
```bash
# Register
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test","email":"test@test.com","password":"123456"}'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"123456"}'

# Get Books
curl http://localhost:5000/api/books
```

---

## 📂 Important Files

| File | Purpose |
|------|---------|
| `MYSQL_SETUP_GUIDE.md` | Complete setup guide |
| `API_DOCUMENTATION.md` | All API endpoints |
| `database_setup.sql` | SQL schema (run this) |
| `README_MYSQL_CONVERSION.md` | MongoDB → MySQL changes |
| `server/.env` | Configuration |

---

## ⚙️ Configuration (.env)

```
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=library_db
JWT_SECRET=any_secret_key_here
JWT_EXPIRE=7d
NODE_ENV=development
```

---

## 🧪 Test Endpoints

### 1. Register Student (No Token Needed)
```bash
POST http://localhost:5000/api/auth/register
Content-Type: application/json

{
  "name": "John Student",
  "email": "john@example.com",
  "password": "password123",
  "role": "student"
}
```

### 2. Register Admin (No Token Needed)
```bash
POST http://localhost:5000/api/auth/register
Content-Type: application/json

{
  "name": "Admin User",
  "email": "admin@example.com",
  "password": "password123",
  "role": "admin"
}
```

### 3. Login (Get Token)
```bash
POST http://localhost:5000/api/auth/login
Content-Type: application/json

{
  "email": "admin@example.com",
  "password": "password123"
}
```

**Copy the token from response**

### 4. Get All Books (No Token Needed)
```bash
GET http://localhost:5000/api/books
```

### 5. Create Book (Admin Only - Token Required)
```bash
POST http://localhost:5000/api/books
Content-Type: application/json
Authorization: Bearer YOUR_TOKEN

{
  "title": "The Great Gatsby",
  "author": "F. Scott Fitzgerald",
  "category": "Fiction",
  "total_copies": 5,
  "available_copies": 5,
  "isbn": "9780743273565",
  "published_year": 1925,
  "description": "A classic novel"
}
```

### 6. Issue Book (Admin Only - Token Required)
```bash
POST http://localhost:5000/api/issues
Content-Type: application/json
Authorization: Bearer YOUR_TOKEN

{
  "user_id": 2,
  "book_id": 1,
  "return_date": "2026-05-12"
}
```

---

## 🛠️ Useful MySQL Commands

```sql
-- Connect to MySQL
mysql -u root -p

-- Show databases
SHOW DATABASES;

-- Use database
USE library_db;

-- Show tables
SHOW TABLES;

-- Show table structure
DESC users;
DESC books;
DESC issued_books;

-- View data
SELECT * FROM users;
SELECT * FROM books;
SELECT * FROM issued_books;

-- Count records
SELECT COUNT(*) FROM users;
SELECT COUNT(*) FROM books;

-- Clear data
DELETE FROM issued_books;
DELETE FROM books;
DELETE FROM users;

-- Drop database
DROP DATABASE library_db;

-- Exit MySQL
exit;
```

---

## 🐛 Troubleshooting

### Error: "ECONNREFUSED 127.0.0.1:3306"
**Solution:** Start MySQL (XAMPP Control Panel → Start MySQL)

### Error: "Unknown database 'library_db'"
**Solution:** Run `database_setup.sql` in phpMyAdmin

### Error: "EADDRINUSE :::5000"
**Solution:** Change PORT in `.env` or kill process:
```bash
lsof -ti:5000 | xargs kill -9
```

### Error: "Access denied for user"
**Solution:** Check `.env` DB_USER and DB_PASSWORD

---

## 📊 Database Structure

```
library_db
├── users (4 fields)
│   ├── id (PRIMARY KEY)
│   ├── name
│   ├── email (UNIQUE)
│   └── password, role
│
├── books (7 fields)
│   ├── id (PRIMARY KEY)
│   ├── title, author, category
│   ├── total_copies, available_copies
│   └── isbn, published_year
│
└── issued_books (8 fields)
    ├── id (PRIMARY KEY)
    ├── user_id (FOREIGN KEY)
    ├── book_id (FOREIGN KEY)
    ├── issue_date, return_date
    ├── status, fine
    └── notes
```

---

## 🔐 Admin Credentials (Sample Data Included)

```
Email: admin@library.com
Password: password123 (plaintext - CHANGE IN PRODUCTION)
```

---

## 📝 API Summary

| Method | Endpoint | Auth | Role |
|--------|----------|------|------|
| POST | /api/auth/register | No | - |
| POST | /api/auth/login | No | - |
| GET | /api/auth/me | Yes | - |
| GET | /api/books | No | - |
| POST | /api/books | Yes | Admin |
| PUT | /api/books/:id | Yes | Admin |
| DELETE | /api/books/:id | Yes | Admin |
| GET | /api/users | Yes | Admin |
| POST | /api/issues | Yes | Admin |
| PUT | /api/issues/:id/return | Yes | Admin |

---

## 🚀 Next Steps

1. ✅ Set up MySQL database
2. ✅ Install backend dependencies
3. ✅ Start server (`npm run dev`)
4. ✅ Test endpoints with cURL/Postman
5. ✅ (Optional) Set up frontend (`npm start` in client folder)
6. ✅ Deploy to production

---

## 📚 Full Documentation

- **Setup Guide:** [MYSQL_SETUP_GUIDE.md](./MYSQL_SETUP_GUIDE.md)
- **API Reference:** [API_DOCUMENTATION.md](./API_DOCUMENTATION.md)
- **Conversion Guide:** [README_MYSQL_CONVERSION.md](./README_MYSQL_CONVERSION.md)

---

## ✨ Backend Stack

- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** MySQL
- **Auth:** JWT + bcryptjs
- **Driver:** mysql2/promise

---

**Ready to Roll! 🎉**

Happy Coding! 🚀
