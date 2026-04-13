import React, { useState, useEffect, useContext } from 'react';
import { useContext as useCtx } from 'react';
import AuthContext from '../context/AuthContext';
import bookService from '../services/bookService';
import '../styles/Dashboard.css';

const Dashboard = () => {
  const { user } = useAuthContext(AuthContext);
  const [stats, setStats] = useState({
    totalBooks: 0,
    availableBooks: 0,
    totalUsers: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const booksData = await bookService.getAllBooks();
      const books = booksData.data || [];
      
      setStats({
        totalBooks: books.length,
        availableBooks: books.reduce((sum, book) => sum + book.availableCopies, 0),
        totalUsers: 0,
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
    setLoading(false);
  };

  if (loading) return <div className="loading">Loading dashboard...</div>;

  return (
    <div className="dashboard">
      <h1>Admin Dashboard</h1>
      <div className="stats-grid">
        <div className="stat-card">
          <h3>📚 Total Books</h3>
          <p className="stat-number">{stats.totalBooks}</p>
        </div>
        <div className="stat-card">
          <h3>✅ Available Books</h3>
          <p className="stat-number">{stats.availableBooks}</p>
        </div>
        <div className="stat-card">
          <h3>👥 Total Users</h3>
          <p className="stat-number">{stats.totalUsers}</p>
        </div>
      </div>
    </div>
  );
};

// Helper function to use context
const useAuthContext = (context) => React.useContext(context);

export default Dashboard;
