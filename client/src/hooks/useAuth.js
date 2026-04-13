import { useContext } from 'react';
import AuthContext from '../context/AuthContext';

/**
 * Custom Hook: useAuth
 * 
 * Makes it easier to access auth context
 * Instead of: const { user } = useContext(AuthContext)
 * Just use: const { user } = useAuth()
 * 
 * Usage:
 *   const { user, login, logout } = useAuth();
 */
const useAuth = () => {
  const context = useContext(AuthContext);

  // Check if hook is used inside AuthProvider
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }

  return context;
};

export default useAuth;
