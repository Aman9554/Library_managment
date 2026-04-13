import React, { useState, useEffect } from 'react';
import bookService from '../services/bookService';
import { useAuth } from '../hooks/useAuth';
import '../styles/BookReviews.css';

const BookReviews = ({ bookId }) => {
  const { user } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [stats, setStats] = useState({
    averageRating: 0,
    totalReviews: 0,
    distribution: {},
  });
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [rating, setRating] = useState(5);
  const [reviewText, setReviewText] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchReviews();
  }, [bookId]);

  const fetchReviews = async () => {
    setLoading(true);
    try {
      const data = await bookService.getReviews(bookId);
      setReviews(data.data || []);
      setStats(data.stats || {});
    } catch (error) {
      console.error('Error fetching reviews:', error);
    }
    setLoading(false);
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!user) {
      alert('Please login to leave a review');
      return;
    }

    setSubmitting(true);
    try {
      await bookService.createReview(bookId, rating, reviewText);
      alert('Review submitted successfully!');
      setRating(5);
      setReviewText('');
      setShowForm(false);
      fetchReviews();
    } catch (error) {
      console.error('Error submitting review:', error);
      alert('Failed to submit review');
    }
    setSubmitting(false);
  };

  const handleMarkHelpful = async (reviewId) => {
    try {
      await bookService.markReviewHelpful(reviewId);
      fetchReviews();
    } catch (error) {
      console.error('Error marking review as helpful:', error);
    }
  };

  const renderStars = (rating, interactive = false, onRate = null) => {
    return (
      <div className="stars">
        {[1, 2, 3, 4, 5].map((star) => (
          <span
            key={star}
            className={`star ${star <= rating ? 'filled' : ''}`}
            onClick={() => interactive && onRate && onRate(star)}
            style={{ cursor: interactive ? 'pointer' : 'default' }}
          >
            ★
          </span>
        ))}
      </div>
    );
  };

  if (loading) {
    return <div className="reviews-loading">Loading reviews...</div>;
  }

  return (
    <div className="book-reviews-container">
      <h2>📖 Customer Reviews & Ratings</h2>

      {/* Rating Summary */}
      <div className="rating-summary">
        <div className="rating-display">
          <div className="average-rating">
            <span className="rating-number">{stats.averageRating || 0}</span>
            <div>{renderStars(Math.round(stats.averageRating || 0))}</div>
            <p className="review-count">Based on {stats.totalReviews || 0} reviews</p>
          </div>

          {/* Rating Distribution */}
          <div className="rating-distribution">
            {[5, 4, 3, 2, 1].map((star) => (
              <div key={star} className="distribution-row">
                <span className="star-label">{star}★</span>
                <div className="progress-bar">
                  <div
                    className="progress-fill"
                    style={{
                      width: `${
                        stats.totalReviews
                          ? ((stats.distribution?.[star] || 0) / stats.totalReviews) * 100
                          : 0
                      }%`,
                    }}
                  ></div>
                </div>
                <span className="count">{stats.distribution?.[star] || 0}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Write Review Button */}
        {user && (
          <button
            className="write-review-btn"
            onClick={() => setShowForm(!showForm)}
          >
            ✍️ Write a Review
          </button>
        )}
      </div>

      {/* Review Form */}
      {showForm && user && (
        <form className="review-form" onSubmit={handleSubmitReview}>
          <h3>Share Your Thoughts</h3>

          <div className="form-group">
            <label>Rating</label>
            <div className="interactive-stars">
              {renderStars(rating, true, setRating)}
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="reviewText">Your Review (Optional)</label>
            <textarea
              id="reviewText"
              value={reviewText}
              onChange={(e) => setReviewText(e.target.value)}
              placeholder="Share your thoughts about this book..."
              rows="4"
            ></textarea>
          </div>

          <div className="form-actions">
            <button type="submit" className="submit-btn" disabled={submitting}>
              {submitting ? 'Submitting...' : 'Submit Review'}
            </button>
            <button
              type="button"
              className="cancel-btn"
              onClick={() => setShowForm(false)}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Reviews List */}
      <div className="reviews-list">
        <h3>Customer Reviews ({reviews.length})</h3>
        {reviews.length > 0 ? (
          reviews.map((review) => (
            <div key={review.id} className="review-item">
              <div className="review-header">
                <div className="reviewer-info">
                  <p className="reviewer-name">{review.user_name}</p>
                  <div className="review-rating">
                    {renderStars(review.rating)}
                  </div>
                </div>
                <span className="review-date">
                  {new Date(review.created_at).toLocaleDateString()}
                </span>
              </div>

              {review.review_text && (
                <p className="review-text">{review.review_text}</p>
              )}

              <div className="review-footer">
                <button
                  className="helpful-btn"
                  onClick={() => handleMarkHelpful(review.id)}
                >
                  👍 Helpful ({review.helpful_count})
                </button>
              </div>
            </div>
          ))
        ) : (
          <p className="no-reviews">No reviews yet. Be the first to review!</p>
        )}
      </div>
    </div>
  );
};

export default BookReviews;
