import React, { useState, useEffect } from 'react';
import bookService from '../services/bookService';
import BookCard from '../components/BookCard';
import SearchFilter from '../components/SearchFilter';
import '../styles/Books.css';

const Books = () => {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: '',
    category: '',
    author: '',
    yearFrom: '',
    yearTo: '',
    availability: '',
    sortBy: 'newest',
  });
  const [pagination, setPagination] = useState({
    page: 1,
    pages: 1,
    total: 0,
  });

  useEffect(() => {
    fetchBooks();
  }, [filters]);

  const fetchBooks = async () => {
    setLoading(true);
    try {
      const params = {
        ...filters,
        limit: 12,
        offset: (pagination.page - 1) * 12,
      };

      const data = await bookService.getAllBooks(params);
      setBooks(data.data || []);
      setPagination({
        page: data.page || 1,
        pages: data.pages || 1,
        total: data.total || 0,
      });
    } catch (error) {
      console.error('Error fetching books:', error);
    }
    setLoading(false);
  };

  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);
    setPagination({ ...pagination, page: 1 }); // Reset to first page on filter change
  };

  const handlePageChange = (newPage) => {
    setPagination({ ...pagination, page: newPage });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="books-main-container">
      {/* Search and Filter Section */}
      <SearchFilter onFilterChange={handleFilterChange} />

      {/* Results Summary */}
      <div className="results-summary">
        <h3>
          📖 Found <span className="result-count">{pagination.total}</span> Books
          {filters.search && ` matching "${filters.search}"`}
        </h3>
      </div>

      {/* Books Grid */}
      {loading ? (
        <div className="loading-container">
          <div className="loading">⏳ Loading books...</div>
        </div>
      ) : (
        <>
          <div className="books-grid">
            {books.length > 0 ? (
              books.map((book) => (
                <BookCard
                  key={book.id}
                  book={book}
                  onIssue={() => console.log('Issue', book.id)}
                />
              ))
            ) : (
              <div className="no-books-message">
                <p>📚 No books found matching your criteria.</p>
                <small>Try adjusting your search filters</small>
              </div>
            )}
          </div>

          {/* Pagination */}
          {pagination.pages > 1 && (
            <div className="pagination-container">
              <button
                className="pagination-btn"
                disabled={pagination.page === 1}
                onClick={() => handlePageChange(pagination.page - 1)}
              >
                ← Previous
              </button>

              <div className="pagination-info">
                Page <span className="current-page">{pagination.page}</span> of{' '}
                <span className="total-pages">{pagination.pages}</span>
              </div>

              <button
                className="pagination-btn"
                disabled={pagination.page === pagination.pages}
                onClick={() => handlePageChange(pagination.page + 1)}
              >
                Next →
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Books;
