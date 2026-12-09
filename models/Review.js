
const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema(
  {
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Fakestore',
      required: true
    },

    userId: {
      type: String,
      required: true
    },

    userName: {
      type: String,
      required: true
    },

    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5
    },

    comment: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 500
    }
  },
  {
    timestamps: true
  }
);

// One review per user for each product
reviewSchema.index(
  { productId: 1, userId: 1 },
  { unique: true }
);

module.exports = mongoose.model('Review', reviewSchema);
