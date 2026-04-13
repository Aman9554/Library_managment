import React, { useState, useEffect } from 'react';
import bookService from '../services/bookService';
import '../styles/IssueBooks.css';

const IssueBooks = () => {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchIssues();
  }, [filter]);

  const fetchIssues = async () => {
    setLoading(true);
    try {
      const status = filter === 'all' ? '' : filter;
      const data = await bookService.getAllIssues(status);
      setIssues(data.data || []);
    } catch (error) {
      console.error('Error fetching issues:', error);
    }
    setLoading(false);
  };

  return (
    <div className="issues-page">
      <h1>📤 Book Issues & Returns</h1>

      <div className="filter-section">
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="filter-select"
        >
          <option value="all">All Issues</option>
          <option value="issued">Issued</option>
          <option value="returned">Returned</option>
        </select>
      </div>

      {loading ? (
        <div className="loading">Loading issues...</div>
      ) : (
        <div className="issues-table">
          <table>
            <thead>
              <tr>
                <th>Student Name</th>
                <th>Book Title</th>
                <th>Issue Date</th>
                <th>Return Date</th>
                <th>Status</th>
                <th>Fine</th>
              </tr>
            </thead>
            <tbody>
              {issues.length > 0 ? (
                issues.map((issue) => (
                  <tr key={issue._id}>
                    <td>{issue.userId?.name}</td>
                    <td>{issue.bookId?.title}</td>
                    <td>{new Date(issue.issueDate).toLocaleDateString()}</td>
                    <td>{new Date(issue.returnDate).toLocaleDateString()}</td>
                    <td>
                      <span className={`status ${issue.status}`}>
                        {issue.status}
                      </span>
                    </td>
                    <td>₹{issue.fine || 0}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="no-data">
                    No issues found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default IssueBooks;
