import React, { createContext, useState, useEffect } from 'react';
import authService from '../services/authService';

// Step 1: Create context (container for user data)
const AuthContext = createContext();

// Step 2: Create provider component (manages user state)
export const AuthProvider = ({ children }) => {
  // State variables
  const [user, setUser] = useState(null);           // Current logged-in user
  const [token, setToken] = useState(null);         // JWT token
  const [loading, setLoading] = useState(true);     // Loading state
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Step 3: On app load, check if user is already logged in (from localStorage)
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        // Get saved token from localStorage
        const savedToken = localStorage.getItem('token');
        
        if (savedToken) {
          // Token exists → User was logged in before
          setToken(savedToken);
          
          // Get user details from backend
          const userData = await authService.getMe();
          setUser(userData.user);
          setIsAuthenticated(true);
        }
      } catch (error) {
        // Token is invalid or expired → Clear it
        console.error('Auth init error:', error);
        localStorage.removeItem('token');
        setToken(null);
        setUser(null);
        setIsAuthenticated(false);
      } finally {
        setLoading(false);
      }
    };

    initializeAuth();
  }, []); // Run once when app starts

  // Step 4: Login function (called when user submits login form)
  const login = (userData, authToken) => {
    setUser(userData);
    setToken(authToken);
    setIsAuthenticated(true);
    
    // Save token to localStorage (so it persists after page refresh)
    localStorage.setItem('token', authToken);
    
    // Save user to localStorage (optional, for quick access)
    localStorage.setItem('user', JSON.stringify(userData));
  };

  // Step 5: Logout function (called when user clicks logout)
  const logout = () => {
    setUser(null);
    setToken(null);
    setIsAuthenticated(false);
    
    // Clear localStorage
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  };

  // Step 6: Register function (called when user submits registration form)
  const register = async (name, email, password) => {
    try {
      // Call backend register endpoint
      const response = await authService.register(name, email, password);
      
      // Auto-login after registration
      login(response.user, response.token);
      
      return response;
    } catch (error) {
      throw error;
    }
  };

  // Step 7: Check if user has specific role
  const hasRole = (role) => {
    return user?.role === role;
  };

  // Step 8: Check if user is admin
  const isAdmin = () => {
    return user?.role === 'admin';
  };

  // Context value (what components can access)
  const value = {
    // Data
    user,
    token,
    isAuthenticated,
    loading,
    
    // Functions
    login,
    logout,
    register,
    hasRole,
    isAdmin,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

// Step 9: Export context for use in components
export default AuthContext;
