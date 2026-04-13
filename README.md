# 📚 Library Management System (MERN)

A complete **MERN Stack** application for managing library operations. This system allows admins to manage books, users, and book issues/returns, while students can browse and request books.

## 🌟 Features

### Backend Features
- ✅ User Authentication (Register/Login with JWT)
- ✅ Role-based Access Control (Admin/Student)
- ✅ Book Management (CRUD operations)
- ✅ Book Issue/Return System
- ✅ Fine Calculation
- ✅ User Management
- ✅ MongoDB Integration

### Frontend Features
- ✅ Authentication UI (Login/Register)
- ✅ Admin Dashboard
- ✅ Book Management Interface
- ✅ Issue/Return Books Management
- ✅ User Management Panel
- ✅ Search & Filter Books
- ✅ Responsive Design
- ✅ Protected Routes

## 🏗️ Project Structure

```
library-management-system/
│
├── server/                          # Node.js + Express Backend
│   ├── config/
│   │   └── db.js                   # MongoDB Connection
│   ├── controllers/
│   │   ├── authController.js       # Authentication Logic
│   │   ├── bookController.js       # Book Operations
│   │   ├── userController.js       # User Management
│   │   └── issueController.js      # Issue/Return Operations
│   ├── models/
│   │   ├── User.js                 # User Schema
│   │   ├── Book.js                 # Book Schema
│   │   └── Issue.js                # Issue Schema
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── bookRoutes.js
│   │   ├── userRoutes.js
│   │   └── issueRoutes.js
│   ├── middleware/
│   │   ├── authMiddleware.js       # JWT Verification
│   │   └── errorMiddleware.js      # Error Handling
│   ├── utils/
│   │   └── generateToken.js        # JWT Token Generation
│   ├── server.js                   # Entry Point
│   ├── .env                        # Environment Variables
│   └── package.json
│
├── client/                          # React Frontend
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   ├── Sidebar.jsx
│   │   │   ├── BookCard.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── pages/
│   │   │   ├── Home.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Books.jsx
│   │   │   ├── IssueBooks.jsx
│   │   │   └── Users.jsx
│   │   ├── services/
│   │   │   ├── api.js              # Axios Configuration
│   │   │   ├── authService.js
│   │   │   └── bookService.js
│   │   ├── context/
│   │   │   └── AuthContext.jsx     # Authentication Context
│   │   ├── styles/
│   │   │   ├── App.css
│   │   │   ├── Auth.css
│   │   │   └── [other styles]
│   │   ├── App.js
│   │   └── index.js
│   ├── .env
│   └── package.json
│
├── .gitignore
├── package.json
└── README.md
```

## 🗄️ Database Design

### User Collection
```json
{
  "_id": ObjectId,
  "name": String,
  "email": String (unique),
  "password": String (hashed),
  "role": String (enum: ["admin", "student"]),
  "createdAt": Date,
  "updatedAt": Date
}
```

### Book Collection
```json
{
  "_id": ObjectId,
  "title": String,
  "author": String,
  "category": String,
  "description": String,
  "totalCopies": Number,
  "availableCopies": Number,
  "isbn": String (unique, optional),
  "publishedYear": Number,
  "createdAt": Date,
  "updatedAt": Date
}
```

### Issue Collection
```json
{
  "_id": ObjectId,
  "userId": ObjectId (ref: User),
  "bookId": ObjectId (ref: Book),
  "issueDate": Date,
  "returnDate": Date,
  "actualReturnDate": Date,
  "status": String (enum: ["issued", "returned"]),
  "fine": Number,
  "notes": String,
  "createdAt": Date,
  "updatedAt": Date
}
```

## 🚀 Getting Started

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (Local or Cloud)
- npm or yarn

### Installation

1. **Clone the Repository**
   ```bash
   git clone https://github.com/yourusername/library-management-system.git
   cd library-management-system
   ```

2. **Install All Dependencies**
   ```bash
   npm run install-all
   ```

3. **Setup Backend**
   ```bash
   cd server
   ```
   
   Create `.env` file:
   ```
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/library-management
   JWT_SECRET=your_jwt_secret_key_change_this
   JWT_EXPIRE=7d
   NODE_ENV=development
   ```
   
   Install dependencies:
   ```bash
   npm install
   ```

4. **Setup Frontend**
   ```bash
   cd client
   ```
   
   Create `.env` file:
   ```
   REACT_APP_API_URL=http://localhost:5000/api
   ```
   
   Install dependencies:
   ```bash
   npm install
   ```

### Running the Application

**Option 1: Run Both Client and Server Simultaneously**
```bash
# From root directory
npm run dev
```

**Option 2: Run Separately**
```bash
# Terminal 1 - Backend
cd server
npm run dev

# Terminal 2 - Frontend
cd client
npm start
```

The application will be available at:
- Frontend: `http://localhost:3000`
- Backend: `http://localhost:5000`

## 📝 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (Protected)

### Books
- `GET /api/books` - Get all books
- `GET /api/books/:id` - Get single book
- `POST /api/books` - Create book (Admin only)
- `PUT /api/books/:id` - Update book (Admin only)
- `DELETE /api/books/:id` - Delete book (Admin only)

### Issues
- `GET /api/issues` - Get all issues (Admin only)
- `GET /api/issues/:id` - Get single issue (Admin only)
- `POST /api/issues` - Issue book (Admin only)
- `PUT /api/issues/:id/return` - Return book (Admin only)

### Users
- `GET /api/users` - Get all users (Admin only)
- `GET /api/users/:id` - Get single user (Admin only)
- `PUT /api/users/:id` - Update user (Admin only)
- `DELETE /api/users/:id` - Delete user (Admin only)

## 🔐 Authentication

The system uses JWT (JSON Web Tokens) for authentication:
- Tokens are stored in localStorage
- All API requests include the token in the Authorization header
- Expired tokens require re-login

## 👥 User Roles

### Admin
- Access to admin dashboard
- Manage all books
- Manage all users
- Manage book issues and returns
- View statistics

### Student
- Browse available books
- Request book issues
- View their issued books
- View book details

## 🛠️ Technologies Used

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM for MongoDB
- **JWT** - Authentication
- **bcryptjs** - Password hashing

### Frontend
- **React** - UI library
- **React Router** - Routing
- **Axios** - HTTP client
- **Context API** - State management
- **CSS3** - Styling

## 📦 Dependencies

### Server
```json
{
  "express": "^4.18.2",
  "mongoose": "^7.0.3",
  "jsonwebtoken": "^9.0.0",
  "bcryptjs": "^2.4.3",
  "cors": "^2.8.5",
  "dotenv": "^16.0.3"
}
```

### Client
```json
{
  "react": "^18.2.0",
  "react-dom": "^18.2.0",
  "react-router-dom": "^6.10.0",
  "axios": "^1.3.4"
}
```

## 🚦 Development Workflow

1. Make changes to files
2. Backend automatically restarts with nodemon
3. Frontend automatically refreshes with React's hot reload
4. Check console for errors

## 📄 License

This project is licensed under the MIT License.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📧 Contact

For any questions or feedback, please contact the development team.

## 🐛 Troubleshooting

### MongoDB Connection Issue
- Ensure MongoDB is running
- Check MONGODB_URI in .env file
- Verify MongoDB credentials

### Port Already in Use
- Change PORT in server/.env
- Change PORT in client package.json dev script

### CORS Errors
- Ensure REACT_APP_API_URL is correct
- Check backend CORS configuration

## 📚 Resources

- [MongoDB Documentation](https://docs.mongodb.com/)
- [Express.js Documentation](https://expressjs.com/)
- [React Documentation](https://react.dev/)
- [JWT Documentation](https://jwt.io/)

---

**Happy Coding! 🎉**
