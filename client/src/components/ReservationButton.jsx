import React, { useState } from 'react';
import bookService from '../services/bookService';
import { useAuth } from '../hooks/useAuth';
import '../styles/ReservationButton.css';

const ReservationButton = ({ bookId, availableCopies = 0, onReserve = null }) => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [reserved, setReserved] = useState(false);
  const [showModal, setShowModal] = useState(false);

  const handleReserve = async () => {
    if (!user) {
      alert('Please login to reserve a book');
      return;
    }

    setLoading(true);
    try {
      const response = await bookService.reserveBook(bookId);
      if (response.success) {
        setReserved(true);
        setShowModal(true);
        if (onReserve) onReserve();
      }
    } catch (error) {
      console.error('Error reserving book:', error);
      alert(error.message || 'Failed to reserve book');
    }
    setLoading(false);
  };

  if (reserved) {
    return (
      <div className="reservation-status reserved">
        <span className="badge">✓ Reserved</span>
        <p className="status-msg">You have reserved this book</p>
      </div>
    );
  }

  return (
    <>
      {availableCopies > 0 ? (
        <button
          className="btn-primary reserve-btn"
          onClick={handleReserve}
          disabled={loading}
        >
          {loading ? '⏳ Reserving...' : '📝 Reserve Book'}
        </button>
      ) : (
        <button
          className="btn-secondary reserve-btn"
          onClick={handleReserve}
          disabled={loading}
        >
          {loading ? '⏳ Reserving...' : '📋 Wait for Availability'}
        </button>
      )}

      {/* Confirmation Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content">
            <h3>✅ Reservation Confirmed!</h3>
            <p>Your book reservation has been successful.</p>
            <p className="modal-info">
              You will receive an email notification when the book is available for pickup.
            </p>
            <div className="modal-estimated">
              <strong>Expected Availability:</strong>
              <p>Within 14 days</p>
            </div>
            <button className="btn-primary" onClick={() => setShowModal(false)}>
              Got It
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default ReservationButton;
