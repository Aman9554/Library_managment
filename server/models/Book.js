const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please provide a book title'],
      trim: true,
    },
    author: {
      type: String,
      required: [true, 'Please provide author name'],
      trim: true,
    },
    category: {
      type: String,
      required: [true, 'Please provide a category'],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    totalCopies: {
      type: Number,
      required: [true, 'Please provide total copies'],
      min: 1,
    },
    availableCopies: {
      type: Number,
      required: [true, 'Please provide available copies'],
      min: 0,
    },
    isbn: {
      type: String,
      unique: true,
      sparse: true,
    },
    publishedYear: {
      type: Number,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Book', bookSchema);
