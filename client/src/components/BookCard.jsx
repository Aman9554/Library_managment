import React from 'react';
import '../styles/BookCard.css';

const BookCard = ({ book, onIssue, onEdit, onDelete, showActions = false }) => {
  return (
    <div className="book-card">
      <div className="book-card-header">
        <h3>{book.title}</h3>
        <span className="book-category">{book.category}</span>
      </div>
      <div className="book-card-body">
        <p>
          <strong>Author:</strong> {book.author}
        </p>
        <p>
          <strong>Available:</strong> {book.availableCopies}/{book.totalCopies}
        </p>
        {book.publishedYear && (
          <p>
            <strong>Year:</strong> {book.publishedYear}
          </p>
        )}
        {book.description && (
          <p className="book-description">{book.description}</p>
        )}
      </div>
      {showActions && (
        <div className="book-card-footer">
          {book.availableCopies > 0 && (
            <button onClick={onIssue} className="btn btn-primary">
              Issue Book
            </button>
          )}
          <button onClick={onEdit} className="btn btn-secondary">
            Edit
          </button>
          <button onClick={onDelete} className="btn btn-danger">
            Delete
          </button>
        </div>
      )}
    </div>
  );
};

export default BookCard;
