import React, { useState, useEffect } from 'react';
import useAuth from '../hooks/useAuth';
import api from '../services/api';
import '../styles/AnalyticsDashboard.css';

const AnalyticsDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [topBooks, setTopBooks] = useState([]);
  const [mostBorrowed, setMostBorrowed] = useState([]);
  const [categoryStats, setCategoryStats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    if (user?.role === 'admin') {
      fetchDashboardData();
    }
  }, [user]);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [statsRes, topBooksRes, mostBorrowedRes, categoriesRes] = await Promise.all([
        api.get('/api/analytics/dashboard'),
        api.get('/api/analytics/top-rated?limit=5'),
        api.get('/api/analytics/most-borrowed?limit=5'),
        api.get('/api/analytics/categories'),
      ]);

      setStats(statsRes.data.data);
      setTopBooks(topBooksRes.data.data || []);
      setMostBorrowed(mostBorrowedRes.data.data || []);
      setCategoryStats(categoriesRes.data.data || []);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    }
    setLoading(false);
  };

  if (!user || user.role !== 'admin') {
    return (
      <div className="auth-error">
        <p>❌ Access Denied. Admin access required.</p>
      </div>
    );
  }

  if (loading) {
    return <div className="loading">⏳ Loading dashboard...</div>;
  }

  return (
    <div className="analytics-dashboard">
      <div className="dashboard-header">
        <h1>📊 Library Analytics Dashboard</h1>
        <p>Overview of library operations and statistics</p>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="stats-grid">
          <StatCard
            icon="📚"
            title="Total Books"
            value={stats.total_books}
            subtitle="In inventory"
          />
          <StatCard
            icon="📖"
            title="Total Copies"
            value={stats.total_copies}
            subtitle="All formats"
          />
          <StatCard
            icon="✅"
            title="Available Now"
            value={stats.total_available}
            subtitle="Ready to borrow"
          />
          <StatCard
            icon="👥"
            title="Active Students"
            value={stats.total_students}
            subtitle="Registered users"
          />
          <StatCard
            icon="🔄"
            title="Active Issues"
            value={stats.active_issues}
            subtitle="Currently borrowed"
          />
          <StatCard
            icon="📋"
            title="Reservations"
            value={stats.active_reservations}
            subtitle="Pending & ready"
          />
          <StatCard
            icon="💰"
            title="Pending Fines"
            value={`₹${stats.pending_fines}`}
            subtitle="Outstanding"
          />
        </div>
      )}

      {/* Tabs */}
      <div className="dashboard-tabs">
        <button
          className={`tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          📊 Overview
        </button>
        <button
          className={`tab-btn ${activeTab === 'books' ? 'active' : ''}`}
          onClick={() => setActiveTab('books')}
        >
          📚 Books
        </button>
        <button
          className={`tab-btn ${activeTab === 'categories' ? 'active' : ''}`}
          onClick={() => setActiveTab('categories')}
        >
          🏷️ Categories
        </button>
      </div>

      {/* Content Sections */}
      {activeTab === 'overview' && (
        <div className="tab-content">
          <div className="content-row">
            <div className="section-card">
              <h3>⭐ Top Rated Books</h3>
              <div className="books-list">
                {topBooks.length > 0 ? (
                  topBooks.map((book, idx) => (
                    <div key={book.id} className="book-item">
                      <span className="ranking">#{idx + 1}</span>
                      <div className="book-info">
                        <p className="book-title">{book.title}</p>
                        <p className="book-author">by {book.author}</p>
                      </div>
                      <div className="book-rating">
                        <span className="rating-value">{book.average_rating}</span>
                        <span className="rating-stars">⭐</span>
                        <span className="review-count">({book.review_count})</span>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="no-data">No rated books yet</p>
                )}
              </div>
            </div>

            <div className="section-card">
              <h3>🔄 Most Borrowed Books</h3>
              <div className="books-list">
                {mostBorrowed.length > 0 ? (
                  mostBorrowed.map((book, idx) => (
                    <div key={book.id} className="book-item">
                      <span className="ranking">#{idx + 1}</span>
                      <div className="book-info">
                        <p className="book-title">{book.title}</p>
                        <p className="book-author">by {book.author}</p>
                      </div>
                      <div className="book-stat">
                        <p className="stat-label">Borrowed</p>
                        <p className="stat-value">{book.borrow_count}</p>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="no-data">No borrow data yet</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'books' && (
        <div className="tab-content">
          <div className="section-card">
            <h3>📈 Book Statistics</h3>
            <div className="book-stats-table">
              <div className="table-header">
                <div className="col">Title</div>
                <div className="col">Author</div>
                <div className="col">Copies</div>
                <div className="col">Borrowed</div>
                <div className="col">Rating</div>
              </div>
              {topBooks.length > 0 ? (
                topBooks.map((book) => (
                  <div key={book.id} className="table-row">
                    <div className="col">{book.title}</div>
                    <div className="col">{book.author}</div>
                    <div className="col">5</div>
                    <div className="col">{book.review_count}</div>
                    <div className="col">{book.average_rating} ⭐</div>
                  </div>
                ))
              ) : (
                <p className="no-data">No data available</p>
              )}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'categories' && (
        <div className="tab-content">
          <div className="section-card">
            <h3>🏷️ Category Distribution</h3>
            <div className="categories-grid">
              {categoryStats.length > 0 ? (
                categoryStats.map((category) => (
                  <div key={category.category} className="category-card">
                    <h4>{category.category}</h4>
                    <div className="category-stat">
                      <span className="stat-label">Books</span>
                      <span className="stat-value">{category.book_count}</span>
                    </div>
                    <div className="category-stat">
                      <span className="stat-label">Borrowed</span>
                      <span className="stat-value">{category.times_borrowed}</span>
                    </div>
                    <div className="category-stat">
                      <span className="stat-label">Rating</span>
                      <span className="stat-value">{category.avg_rating} ⭐</span>
                    </div>
                  </div>
                ))
              ) : (
                <p className="no-data">No category data available</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Stat Card Component
const StatCard = ({ icon, title, value, subtitle }) => (
  <div className="stat-card">
    <div className="icon">{icon}</div>
    <div className="content">
      <h3>{title}</h3>
      <p className="value">{value}</p>
      <p className="subtitle">{subtitle}</p>
    </div>
  </div>
);

export default AnalyticsDashboard;
