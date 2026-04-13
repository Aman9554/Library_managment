# 📡 Library Management System - API Documentation

## Base URL
```
http://localhost:5000/api
```

---

## Authentication

### Token Format
```
Authorization: Bearer <jwt_token>
```

All protected endpoints require this header.

---

## 🔐 Authentication Endpoints

### 1. Register User
```
POST /auth/register
```

**Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "student"  // optional: "admin" or "student", defaults to "student"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "User registered successfully",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "role": "student"
  }
}
```

---

### 2. Login User
```
POST /auth/login
```

**Body:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "User logged in successfully",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "role": "student"
  }
}
```

---

### 3. Get Current User
```
GET /auth/me
```

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "role": "student"
  }
}
```

---

## 📚 Books Endpoints

### 1. Get All Books
```
GET /books
```

**Query Parameters:**
- `category` (optional): Filter by category
- `search` (optional): Search by title or author

**Example:**
```
GET /books?category=Fiction&search=Gatsby
```

**Response (200):**
```json
{
  "success": true,
  "count": 2,
  "data": [
    {
      "id": 1,
      "title": "The Great Gatsby",
      "author": "F. Scott Fitzgerald",
      "category": "Fiction",
      "description": "A classic novel",
      "total_copies": 5,
      "available_copies": 3,
      "isbn": "9780743273565",
      "published_year": 1925,
      "created_at": "2026-04-12T10:30:00.000Z",
      "updated_at": "2026-04-12T10:30:00.000Z"
    }
  ]
}
```

---

### 2. Get Single Book
```
GET /books/:id
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "title": "The Great Gatsby",
    "author": "F. Scott Fitzgerald",
    "category": "Fiction",
    "description": "A classic novel",
    "total_copies": 5,
    "available_copies": 3,
    "isbn": "9780743273565",
    "published_year": 1925
  }
}
```

---

### 3. Create Book
```
POST /books
```

**Headers:**
```
Authorization: Bearer <admin_token>
```

**Body:**
```json
{
  "title": "New Book Title",
  "author": "Author Name",
  "category": "Fiction",
  "total_copies": 5,
  "available_copies": 5,
  "isbn": "1234567890",
  "published_year": 2024,
  "description": "Book description"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Book created successfully",
  "data": {
    "id": 5,
    "title": "New Book Title",
    "author": "Author Name",
    "category": "Fiction",
    "total_copies": 5,
    "available_copies": 5,
    "isbn": "1234567890",
    "published_year": 2024,
    "description": "Book description"
  }
}
```

---

### 4. Update Book
```
PUT /books/:id
```

**Headers:**
```
Authorization: Bearer <admin_token>
```

**Body:** (Only include fields to update)
```json
{
  "title": "Updated Title",
  "available_copies": 4
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Book updated successfully",
  "data": {
    "id": 1,
    "title": "Updated Title",
    "author": "F. Scott Fitzgerald",
    "available_copies": 4
  }
}
```

---

### 5. Delete Book
```
DELETE /books/:id
```

**Headers:**
```
Authorization: Bearer <admin_token>
```

**Response (200):**
```json
{
  "success": true,
  "message": "Book deleted successfully",
  "data": {}
}
```

---

## 👥 Users Endpoints

### 1. Get All Users
```
GET /users
```

**Headers:**
```
Authorization: Bearer <admin_token>
```

**Query Parameters:**
- `role` (optional): Filter by role ("admin" or "student")

**Response (200):**
```json
{
  "success": true,
  "count": 3,
  "data": [
    {
      "id": 1,
      "name": "John Doe",
      "email": "john@example.com",
      "role": "student",
      "created_at": "2026-04-12T10:00:00.000Z"
    }
  ]
}
```

---

### 2. Get Single User
```
GET /users/:id
```

**Headers:**
```
Authorization: Bearer <admin_token>
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "role": "student",
    "created_at": "2026-04-12T10:00:00.000Z"
  }
}
```

---

### 3. Update User
```
PUT /users/:id
```

**Headers:**
```
Authorization: Bearer <admin_token>
```

**Body:**
```json
{
  "name": "Jane Doe",
  "email": "jane@example.com",
  "role": "admin"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "User updated successfully",
  "data": {
    "id": 1,
    "name": "Jane Doe",
    "email": "jane@example.com",
    "role": "admin"
  }
}
```

---

### 4. Delete User
```
DELETE /users/:id
```

**Headers:**
```
Authorization: Bearer <admin_token>
```

**Response (200):**
```json
{
  "success": true,
  "message": "User deleted successfully",
  "data": {}
}
```

---

## 📤 Issues (Book Issues/Returns) Endpoints

### 1. Get All Issues
```
GET /issues
```

**Headers:**
```
Authorization: Bearer <admin_token>
```

**Query Parameters:**
- `status` (optional): "issued" or "returned"
- `user_id` (optional): Filter by user ID

**Example:**
```
GET /issues?status=issued&user_id=2
```

**Response (200):**
```json
{
  "success": true,
  "count": 2,
  "data": [
    {
      "id": 1,
      "user_id": 2,
      "book_id": 1,
      "user_name": "John Doe",
      "user_email": "john@example.com",
      "book_title": "The Great Gatsby",
      "book_author": "F. Scott Fitzgerald",
      "issue_date": "2026-04-12",
      "return_date": "2026-05-12",
      "actual_return_date": null,
      "status": "issued",
      "fine": 0,
      "notes": null
    }
  ]
}
```

---

### 2. Get Single Issue
```
GET /issues/:id
```

**Headers:**
```
Authorization: Bearer <admin_token>
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "user_id": 2,
    "book_id": 1,
    "user_name": "John Doe",
    "book_title": "The Great Gatsby",
    "issue_date": "2026-04-12",
    "return_date": "2026-05-12",
    "actual_return_date": null,
    "status": "issued",
    "fine": 0
  }
}
```

---

### 3. Issue Book
```
POST /issues
```

**Headers:**
```
Authorization: Bearer <admin_token>
```

**Body:**
```json
{
  "user_id": 2,
  "book_id": 1,
  "return_date": "2026-05-12"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Book issued successfully",
  "data": {
    "id": 1,
    "user_id": 2,
    "book_id": 1,
    "issue_date": "2026-04-12",
    "return_date": "2026-05-12",
    "status": "issued"
  }
}
```

**Possible Errors:**
- 404: User not found
- 404: Book not found
- 400: No copies available

---

### 4. Return Book
```
PUT /issues/:id/return
```

**Headers:**
```
Authorization: Bearer <admin_token>
```

**Body:**
```json
{
  "fine": 50,
  "notes": "Book returned in good condition"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Book returned successfully",
  "data": {
    "id": 1,
    "status": "returned",
    "actual_return_date": "2026-05-15",
    "fine": 50,
    "notes": "Book returned in good condition"
  }
}
```

---

## Health Check

### Server Status
```
GET /health
```

**Response (200):**
```json
{
  "success": true,
  "message": "Server is running with MySQL"
}
```

---

## Error Responses

### 400 - Bad Request
```json
{
  "success": false,
  "message": "Please provide all required fields"
}
```

### 401 - Unauthorized
```json
{
  "success": false,
  "message": "Not authorized to access this route"
}
```

### 403 - Forbidden
```json
{
  "success": false,
  "message": "User role student is not authorized"
}
```

### 404 - Not Found
```json
{
  "success": false,
  "message": "Book not found"
}
```

### 500 - Server Error
```json
{
  "success": false,
  "message": "An error occurred"
}
```

---

## Testing with cURL

### Test Register
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "password123",
    "role": "student"
  }'
```

### Test Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

### Test Get All Books
```bash
curl http://localhost:5000/api/books
```

### Test Protected Route
```bash
curl -H "Authorization: Bearer YOUR_TOKEN" \
  http://localhost:5000/api/auth/me
```

---

## Rate Limiting

Currently no rate limiting is implemented. Consider adding it in production.

---

## Pagination (Future Enhancement)

Pagination is not yet implemented. All endpoints return complete datasets.

---

## Version

**API Version:** 1.0.0  
**Last Updated:** April 12, 2026  
**Database:** MySQL

---

## Support

For issues or questions, please refer to the main README.md or MYSQL_SETUP_GUIDE.md
