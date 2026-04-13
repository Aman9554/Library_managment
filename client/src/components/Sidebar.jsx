import React, { useContext } from 'react';
import { Link } from 'react-router-dom';
import AuthContext from '../context/AuthContext';
import '../styles/Sidebar.css';

const Sidebar = () => {
  const { user } = useContext(AuthContext);

  if (user?.role !== 'admin') {
    return null;
  }

  return (
    <aside className="sidebar">
      <div className="sidebar-menu">
        <Link to="/dashboard" className="sidebar-link">
          📊 Dashboard
        </Link>
        <Link to="/books" className="sidebar-link">
          📚 Manage Books
        </Link>
        <Link to="/add-book" className="sidebar-link">
          ➕ Add Book
        </Link>
        <Link to="/users" className="sidebar-link">
          👥 Manage Users
        </Link>
        <Link to="/issues" className="sidebar-link">
          📤 Book Issues
        </Link>
        <Link to="/returns" className="sidebar-link">
          📥 Book Returns
        </Link>
      </div>
    </aside>
  );
};

export default Sidebar;
