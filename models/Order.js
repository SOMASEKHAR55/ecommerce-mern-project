
const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema(
  {
    userId: {
      type: String,
      required: true,
      index: true
    },

    customer: {
      name: {
        type: String,
        required: true,
        trim: true
      },
      email: {
        type: String,
        required: true,
        trim: true
      },
      phone: {
        type: String,
        required: true,
        trim: true
      },
      address: {
        type: String,
        required: true,
        trim: true
      }
    },

    items: [
      {
        productId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Fakestore',
          required: true
        },
        title: {
          type: String,
          required: true
        },
        image: String,
        price: {
          type: Number,
          required: true
        },
        quantity: {
          type: Number,
          required: true,
          min: 1
        }
      }
    ],

    totalAmount: {
      type: Number,
      required: true,
      min: 0
    },
    
    subtotalAmount: {
      type: Number,
      required: true,
      min: 0
    },

    couponCode: {
      type: String,
      trim: true,
      uppercase: true,
      default: ''
    },

    discountAmount: {
      type: Number,
      default: 0,
      min: 0
    },

    paymentMethod: {
      type: String,
      enum: ['COD', 'UPI', 'Debit Card', 'Credit Card'],
      default: 'COD',
      required: true
    },

    paymentStatus: {
      type: String,
      enum: ['Demo - Not Paid', 'Demo - Paid'],
      default: 'Demo - Not Paid',
      required: true
    },

    orderStatus: {
      type: String,
      enum: [
        'Placed',
        'Processing',
        'Shipped',
        'Delivered',
        'Cancelled'
      ],
      default: 'Placed'
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Order', orderSchema);
