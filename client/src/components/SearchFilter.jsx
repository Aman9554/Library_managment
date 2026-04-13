import React, { useState, useEffect } from 'react';
import bookService from '../services/bookService';
import '../styles/SearchFilter.css';

const SearchFilter = ({ onFilterChange }) => {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [author, setAuthor] = useState('');
  const [yearFrom, setYearFrom] = useState('');
  const [yearTo, setYearTo] = useState('');
  const [availability, setAvailability] = useState('');
  const [sortBy, setSortBy] = useState('newest');

  const [categories, setCategories] = useState([]);
  const [authors, setAuthors] = useState([]);
  const [yearRange, setYearRange] = useState({ minYear: 1950, maxYear: 2025 });
  const [showAdvanced, setShowAdvanced] = useState(false);

  useEffect(() => {
    loadFilterOptions();
  }, []);

  const loadFilterOptions = async () => {
    try {
      const [catData, authData, yearData] = await Promise.all([
        bookService.getCategories(),
        bookService.getAuthors(),
        bookService.getYearRange(),
      ]);

      setCategories(catData.data || []);
      setAuthors(authData.data || []);
      setYearRange(yearData.data || { minYear: 1950, maxYear: 2025 });
    } catch (error) {
      console.error('Error loading filter options:', error);
    }
  };

  const handleFilterChange = () => {
    const filters = {
      search: search.trim(),
      category,
      author,
      yearFrom,
      yearTo,
      availability,
      sortBy,
    };

    onFilterChange(filters);
  };

  useEffect(() => {
    handleFilterChange();
  }, [search, category, author, yearFrom, yearTo, availability, sortBy]);

  const handleReset = () => {
    setSearch('');
    setCategory('');
    setAuthor('');
    setYearFrom('');
    setYearTo('');
    setAvailability('');
    setSortBy('newest');
  };

  return (
    <div className="search-filter">
      <div className="filter-header">
        <h2>📚 Search & Filter Books</h2>
      </div>

      {/* Main Search Bar */}
      <div className="search-bar">
        <input
          type="text"
          placeholder="🔍 Search by title, author, or ISBN..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="search-input-main"
        />
      </div>

      {/* Main Filters */}
      <div className="filter-row">
        <div className="filter-group">
          <label>Category</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="filter-select"
          >
            <option value="">All Categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-group">
          <label>Sort By</label>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="filter-select"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="title-asc">Title (A-Z)</option>
            <option value="title-desc">Title (Z-A)</option>
            <option value="author-asc">Author (A-Z)</option>
            <option value="author-desc">Author (Z-A)</option>
            <option value="year-newest">Year (Newest)</option>
            <option value="year-oldest">Year (Oldest)</option>
            <option value="available-most">Most Available</option>
          </select>
        </div>

        <div className="filter-group">
          <label>Availability</label>
          <select
            value={availability}
            onChange={(e) => setAvailability(e.target.value)}
            className="filter-select"
          >
            <option value="">All Books</option>
            <option value="available">✅ Available</option>
            <option value="unavailable">❌ Unavailable</option>
          </select>
        </div>
      </div>

      {/* Toggle Advanced Filters */}
      <div className="filter-toggle">
        <button
          className="toggle-btn"
          onClick={() => setShowAdvanced(!showAdvanced)}
        >
          {showAdvanced ? '▼ Less Filters' : '▶ More Filters'}
        </button>
      </div>

      {/* Advanced Filters */}
      {showAdvanced && (
        <div className="advanced-filters">
          <div className="filter-group">
            <label>Author</label>
            <select
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              className="filter-select"
            >
              <option value="">All Authors</option>
              {authors.map((auth) => (
                <option key={auth} value={auth}>
                  {auth}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <label>Publication Year Range</label>
            <div className="year-range">
              <input
                type="number"
                placeholder="From"
                value={yearFrom}
                onChange={(e) => setYearFrom(e.target.value)}
                min={yearRange.minYear}
                max={yearRange.maxYear}
                className="year-input"
              />
              <span className="year-separator">-</span>
              <input
                type="number"
                placeholder="To"
                value={yearTo}
                onChange={(e) => setYearTo(e.target.value)}
                min={yearRange.minYear}
                max={yearRange.maxYear}
                className="year-input"
              />
            </div>
            <small className="year-hint">
              Range: {yearRange.minYear} to {yearRange.maxYear}
            </small>
          </div>
        </div>
      )}

      {/* Reset Button */}
      <div className="filter-actions">
        <button className="reset-btn" onClick={handleReset}>
          🔄 Reset Filters
        </button>
      </div>
    </div>
  );
};

export default SearchFilter;
