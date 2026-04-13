import api from './api';

const bookService = {
  getAllBooks: async (params = {}) => {
    try {
      const response = await api.get('/books', {
        params,
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  getBook: async (id) => {
    try {
      const response = await api.get(`/books/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  createBook: async (bookData) => {
    try {
      const response = await api.post('/books', bookData);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  updateBook: async (id, bookData) => {
    try {
      const response = await api.put(`/books/${id}`, bookData);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  deleteBook: async (id) => {
    try {
      const response = await api.delete(`/books/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Filter endpoints
  getCategories: async () => {
    try {
      const response = await api.get('/books/filters/categories');
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  getAuthors: async () => {
    try {
      const response = await api.get('/books/filters/authors');
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  getYearRange: async () => {
    try {
      const response = await api.get('/books/filters/years');
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  issueBook: async (userId, bookId, returnDate) => {
    try {
      const response = await api.post('/issues', {
        userId,
        bookId,
        returnDate,
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  returnBook: async (issueId, fineAmount = 0, notes = '') => {
    try {
      const response = await api.put(`/issues/${issueId}/return`, {
        fineAmount,
        notes,
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  getAllIssues: async (status = '', userId = '') => {
    try {
      const response = await api.get('/issues', {
        params: {
          status,
          userId,
        },
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  getIssue: async (id) => {
    try {
      const response = await api.get(`/issues/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Review endpoints
  createReview: async (bookId, rating, reviewText) => {
    try {
      const response = await api.post('/reviews', {
        bookId,
        rating,
        reviewText,
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  getReviews: async (bookId) => {
    try {
      const response = await api.get(`/reviews/book/${bookId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  deleteReview: async (reviewId) => {
    try {
      const response = await api.delete(`/reviews/${reviewId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  markReviewHelpful: async (reviewId) => {
    try {
      const response = await api.put(`/reviews/${reviewId}/helpful`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Reservation endpoints
  reserveBook: async (bookId) => {
    try {
      const response = await api.post('/reservations', {
        bookId,
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  getUserReservations: async (status = '') => {
    try {
      const response = await api.get('/reservations', {
        params: { status },
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  cancelReservation: async (reservationId) => {
    try {
      const response = await api.delete(`/reservations/${reservationId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },
};

export default bookService;
