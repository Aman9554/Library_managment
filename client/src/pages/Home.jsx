import React, { useState, useEffect, useContext } from 'react';
import AuthContext from '../context/AuthContext';
import bookService from '../services/bookService';
import '../styles/Home.css';

const Home = () => {
  const { isAuthenticated } = useContext(AuthContext);
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchBooks();
  }, [search]);

  const fetchBooks = async () => {
    setLoading(true);
    try {
      const data = await bookService.getAllBooks('', search);
      setBooks(data.data || []);
    } catch (error) {
      console.error('Error fetching books:', error);
    }
    setLoading(false);
  };

  return (
    <div className="home">
      <div className="home-hero">
        <h1>Welcome to Library Management System</h1>
        <p>Find and manage books effortlessly</p>
      </div>

      {isAuthenticated && (
        <div className="search-section">
          <input
            type="text"
            placeholder="Search books by title or author..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="search-input"
          />
        </div>
      )}

      {loading ? (
        <div className="loading">Loading books...</div>
      ) : (
        <div className="books-grid">
          {books.length > 0 ? (
            books.map((book) => (
              <div key={book._id} className="book-item">
                <h3>{book.title}</h3>
                <p>by {book.author}</p>
                <span className="available">
                  {book.availableCopies} available
                </span>
              </div>
            ))
          ) : (
            <p className="no-books">No books found</p>
          )}
        </div>
      )}
    </div>
  );
};

export default Home;
