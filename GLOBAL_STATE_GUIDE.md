# 🌍 Global User State (AuthContext) - Complete Guide

## What We Built

A **Global User State** using React Context API that:
- ✅ Stores logged-in user info (name, email, role)
- ✅ Stores JWT token for API calls
- ✅ Persists login after page refresh (localStorage)
- ✅ Provides login/logout/register functions
- ✅ Accessible from ANY component without prop drilling

---

## 📁 File Structure

```
client/src/
├── context/
│   └── AuthContext.js          # 🌍 Global state management
├── components/
│   ├── ProtectedRoute.jsx      # 🔐 Security gate
│   └── Navbar.jsx              # Shows user info
├── pages/
│   ├── Login.jsx               # Calls login()
│   ├── Register.jsx            # Calls register()
│   └── Dashboard.jsx           # Access user data
└── services/
    └── authService.js          # API calls
```

---

## 🎯 How It Works (Step-by-Step)

### **Step 1: App Loads**

```javascript
// App.js
function App() {
  return (
    <Router>
      <AuthProvider>           {/* Wrap entire app */}
        <AppContent />
      </AuthProvider>
    </Router>
  );
}

// AuthContext.js - On app load:
useEffect(() => {
  const savedToken = localStorage.getItem('token');
  if (savedToken) {
    // User was logged in before → Get user data
    const userData = await authService.getMe();
    setUser(userData.user);
    setIsAuthenticated(true);
  }
  setLoading(false);
}, []); // Run once on mount
```

**What Happens:**
1. App starts
2. AuthProvider checks localStorage for saved token
3. If token exists → Fetch user data from backend
4. Set global state (user, token, loading)

---

### **Step 2: User Logs In**

```javascript
// Login.jsx
const handleSubmit = async (e) => {
  // Send login request to backend
  const response = await authService.login(email, password);
  // Response: { user: {...}, token: "eyJ..." }

  // Store in global context
  login(response.user, response.token);
  // This calls the login() function from AuthContext
};

// AuthContext.js - login() function:
const login = (userData, authToken) => {
  setUser(userData);                    // Store user
  setToken(authToken);                  // Store token
  setIsAuthenticated(true);             // Mark as logged in
  localStorage.setItem('token', authToken); // Persist token
};
```

**What Happens:**
1. User types email & password
2. Frontend sends to backend
3. Backend verifies and returns token
4. Frontend stores in Context + localStorage
5. Now user is logged in globally!

---

### **Step 3: Use User Data in Components**

```javascript
// ANY component can access:
const { user, token, logout, isAuthenticated } = useContext(AuthContext);

// Example: Navbar.jsx
{isAuthenticated ? (
  <>
    <span>Welcome, {user.name}</span>  {/* Show username */}
    <button onClick={logout}>Logout</button>
  </>
) : (
  <>
    <Link to="/login">Login</Link>
  </>
)}
```

**Example: Dashboard.jsx**

```javascript
const Dashboard = () => {
  const { user, isAdmin } = useContext(AuthContext);

  return (
    <div>
      <h1>Welcome, {user.name}!</h1>
      
      {/* Show different content for admins */}
      {isAdmin() ? (
        <div>
          <h2>Admin Panel</h2>
          <button>Add Book</button>
          <button>Manage Users</button>
        </div>
      ) : (
        <div>
          <h2>Student Area</h2>
          <p>Browse and issue books here</p>
        </div>
      )}
    </div>
  );
};
```

---

## 🔐 Protected Routes

```javascript
// ProtectedRoute.jsx
const ProtectedRoute = ({ children, requiredRole = null }) => {
  const { isAuthenticated, user, loading } = useContext(AuthContext);

  // Step 1: Loading state
  if (loading) {
    return <div>Loading...</div>;
  }

  // Step 2: Check if logged in
  if (!isAuthenticated) {
    return <Navigate to="/login" />;  // Redirect to login
  }

  // Step 3: Check role (if required)
  if (requiredRole && user.role !== requiredRole) {
    return <div>Access Denied</div>;   // Block non-admins
  }

  // Step 4: All checks passed
  return children;
};

// Usage in App.js:
<Route
  path="/dashboard"
  element={
    <ProtectedRoute requiredRole="admin">
      <Dashboard />
    </ProtectedRoute>
  }
/>

// Benefits:
// ✅ Anyone can try to access /dashboard
// ✅ Not logged in? → Redirects to login
// ✅ Not admin? → Shows "Access Denied"
// ✅ Is admin? → Shows dashboard
```

---

## 💾 LocalStorage Persistence

**Why we need localStorage:**

```
❌ Without localStorage:
  User logs in → Page refreshes → Lost login state 😞

✅ With localStorage:
  User logs in → Token saved to disk
  Page refreshes → Check disk → Found token! ✅
  Fetch user data → User stays logged in 🎉
```

**How it works:**

```javascript
// Login
const login = (userData, authToken) => {
  localStorage.setItem('token', authToken);
  // Saves token to browser disk
};

// App loads
useEffect(() => {
  const savedToken = localStorage.getItem('token');
  // Reads token from browser disk
  if (savedToken) {
    // Token exists → restore login
  }
});

// Logout
const logout = () => {
  localStorage.removeItem('token');
  // Delete token from disk
};
```

---

## 📊 Context API Methods

```javascript
const {
  // DATA
  user,                 // { id, name, email, role }
  token,                // JWT token string
  isAuthenticated,      // boolean
  loading,              // boolean (loading state)

  // FUNCTIONS
  login(user, token),   // Login function
  logout(),             // Logout function
  register(n, e, p),    // Register function
  hasRole(role),        // Check if user has role
  isAdmin(),            // Check if admin
} = useContext(AuthContext);
```

---

## 🔄 Complete Flow Diagram

```
┌─────────────────────────────────────────────────┐
│  App Starts                                     │
│  AuthProvider wraps entire app                  │
└────────────────┬────────────────────────────────┘
                 ↓
┌─────────────────────────────────────────────────┐
│  useEffect checks localStorage                  │
│  Did user log in before?                        │
└────────────────┬────────────────────────────────┘
                 ↓
        ├─ YES → Fetch user data
        │        Set: user, token, isAuthenticated
        │        Set: loading = false ✅
        │
        └─ NO → User stays null
                Set: loading = false ✅

┌─────────────────────────────────────────────────┐
│  User sees Navbar                               │
│  Navbar checks: isAuthenticated?                │
└────────────────┬────────────────────────────────┘
                 ↓
        ├─ YES → Show "Welcome, Ali" + Logout
        │
        └─ NO → Show "Login" + "Register"

┌─────────────────────────────────────────────────┐
│  User clicks "Login" button                     │
│  Login page called                              │
└────────────────┬────────────────────────────────┘
                 ↓
┌─────────────────────────────────────────────────┐
│  handleSubmit sends to backend                  │
│  /api/auth/login                                │
└────────────────┬────────────────────────────────┘
                 ↓
┌─────────────────────────────────────────────────┐
│  Backend verifies → Returns token + user        │
└────────────────┬────────────────────────────────┘
                 ↓
┌─────────────────────────────────────────────────┐
│  Frontend calls: login(user, token)             │
│  This updates GLOBAL state                      │
└────────────────┬────────────────────────────────┘
                 ↓
┌─────────────────────────────────────────────────┐
│  ALL components re-render   with new state      │
│  Navbar shows "Welcome!"                        │
│  Protected routes now allow access              │
│  localStorage saves token                       │
└─────────────────────────────────────────────────┘
```

---

## 🎯 Real-World Examples

### **Example 1: Check if Admin in Any Component**

```javascript
const ManageBooks = () => {
  const { user, isAdmin } = useContext(AuthContext);

  if (!isAdmin()) {
    return <h2>Only admins can manage books</h2>;
  }

  return (
    <div>
      <h2>Manage Books</h2>
      {/* Admin panel */}
    </div>
  );
};
```

### **Example 2: Show Different UI Based on Login**

```javascript
const Header = () => {
  const { isAuthenticated, user, logout } = useContext(AuthContext);

  return (
    <header>
      <h1>Library System</h1>
      {isAuthenticated ? (
        <div>
          <p>Logged in as: {user.name}</p>
          <button onClick={logout}>Logout</button>
        </div>
      ) : (
        <p>Please login first</p>
      )}
    </header>
  );
};
```

### **Example 3: Redirect if Not Logged In**

```javascript
const MyBooks = () => {
  const { isAuthenticated, user } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, navigate]);

  return (
    <div>
      <h2>{user.name}'s Books</h2>
      {/* Show user's books */}
    </div>
  );
};
```

---

## ⚡ Best Practices

### ✅ DO:
```javascript
// Use context for global state
const { user } = useContext(AuthContext);

// Check loading before using user
const { loading, user } = useContext(AuthContext);
if (loading) return <div>Loading...</div>;

// Use helper functions
const { isAdmin } = useContext(AuthContext);
if (isAdmin()) { ... }

// Protect routes properly
<ProtectedRoute requiredRole="admin">
  <Dashboard />
</ProtectedRoute>
```

### ❌ DON'T:
```javascript
// Don't pass auth through props
<Dashboard user={user} />  // ❌ Prop drilling

// Don't skip loading check
if (user.role === 'admin') { }  // ❌ user might be null

// Don't manually check localStorage
const token = localStorage.getItem('token');  // ❌ Use context instead

// Don't forget to import context
const { user } = useState(...);  // ❌ Wrong! Should be useContext
```

---

## 🧪 Testing Your Setup

### **Test 1: Login Works**

```javascript
// 1. Go to http://localhost:3000/login
// 2. Enter email: admin@library.com
// 3. Enter password: password123
// 4. Click Login
// 5. Should see: "Welcome, Admin User" in Navbar ✅
```

### **Test 2: Page Refresh Persists Login**

```javascript
// 1. Login (see "Welcome, Admin User")
// 2. Press F5 to refresh page
// 3. Still see "Welcome, Admin User" ✅
// 4. This means localStorage works!
```

### **Test 3: Protected Routes Work**

```javascript
// 1. Logout (click logout button)
// 2. Try to visit: http://localhost:3000/dashboard
// 3. Should redirect to /login ✅
```

### **Test 4: Admin vs Student**

```javascript
// Login as admin:
// - See all admin features ✅

// Logout and login as student:
// - Admin features hidden ✅
// - Different dashboard ✅
```

---

## 📞 Troubleshooting

### Problem: User data not persisting after refresh
**Solution:** Check if localStorage.setItem() is called in login()

### Problem: "Cannot read property 'user' of undefined"
**Solution:** Check if component is wrapped in AuthProvider

### Problem: ProtectedRoute always redirects to login
**Solution:** Check if token is valid in localStorage

### Problem: Changes to user don't reflect in other components
**Solution:** Make sure you're using useContext, not useState

---

## 🎉 What You've Built

✅ **Persistent Authentication** - Stay logged in after refresh  
✅ **Global State Management** - Access user from any component  
✅ **Protected Routes** - Only logged-in/admin users access certain pages  
✅ **Secure Token Handling** - JWT token automatically sent with API calls  
✅ **Role-Based Access** - Different features for admin vs student  
✅ **Clean Code** - No prop drilling, reusable patterns  

---

## 🚀 Next Steps

1. Create custom hooks (useAuth)
2. Add refresh token logic
3. Add role-based UI rendering
4. Add logout on token expiration
5. Add "Remember Me" functionality

**Your global state is ready to use!** 🎊
