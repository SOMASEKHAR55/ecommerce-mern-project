
const mongoose = require('mongoose');

const fakestoreSchema = new mongoose.Schema({
  id: Number,

  title: {
    type: String,
    required: true,
    trim: true
  },

  description: String,

  // Current selling price
  price: {
    type: Number,
    required: true,
    min: 0
  },

  category: {
    type: String,
    required: true,
    trim: true
  },

  image: String,

  rating: {
    rate: {
      type: Number,
      default: 0
    },
    count: {
      type: Number,
      default: 0
    }
  },

  // New fields for professional product catalog
  brand: {
    type: String,
    trim: true
  },

  originalPrice: {
    type: Number,
    min: 0
  },

  discountPercentage: {
    type: Number,
    min: 0,
    max: 100,
    default: 0
  },

  stock: {
    type: Number,
    min: 0
  },

  isFeatured: {
    type: Boolean,
    default: false
  },

  dealTag: {
    type: String,
    trim: true
  }

});

module.exports = mongoose.model('Fakestore', fakestoreSchema);
