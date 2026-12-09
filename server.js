
require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const Fakestore = require('./models/Fakestores');
const Order = require('./models/Order');
const Review = require('./models/Review');
const Coupon = require('./models/Coupon');

const { initializeApp, cert } = require('firebase-admin/app');
const { getAuth } = require('firebase-admin/auth');

const nodemailer = require('nodemailer');

const app = express();
const port = process.env.PORT || 3000;

// =====================================
// FIREBASE ADMIN CONFIGURATION
// =====================================

const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT
  ? JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)
  : require('./shopping-a514a-firebase-adminsdk-fbsvc-1ccff07786.json');
initializeApp({
  credential: cert(serviceAccount)
});

const firebaseAuth = getAuth();

// =====================================
// AUTHENTICATION MIDDLEWARE
// =====================================

// VERIFY ADMIN
const verifyAdmin = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        message: 'Authentication required.'
      });
    }

    const token = authHeader.split(' ')[1];
    const decodedToken = await firebaseAuth.verifyIdToken(token, true);

    if (decodedToken.admin !== true) {
      return res.status(403).json({
        message: 'Admin access only.'
      });
    }

    req.user = decodedToken;
    next();

  } catch (error) {
    return res.status(401).json({
      message: 'Invalid or expired authentication token.'
    });
  }
};

// VERIFY AUTHENTICATED USER
const verifyUser = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Please login to continue.'
      });
    }

    const token = authHeader.split(' ')[1];
    const decodedToken = await firebaseAuth.verifyIdToken(token, true);

    req.user = decodedToken;
    next();

  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired authentication token.'
    });
  }
};

// =====================================
// MIDDLEWARE
// =====================================

app.use(cors());
app.use(express.json());

// =====================================
// EMAIL CONFIGURATION
// =====================================

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

// =====================================
// CONTACT FORM API
// =====================================

app.post('/api/contact', async (req, res) => {
  try {
    const { name, email, message } = req.body;

    if (!name?.trim() || !email?.trim() || !message?.trim()) {
      return res.status(400).json({
        success: false,
        message: 'All fields are required.'
      });
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email.trim())) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid email address.'
      });
    }

    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: process.env.CONTACT_RECEIVER,
      replyTo: email.trim(),
      subject: `New Contact Message from ${name.trim()}`,
      text: `
Name: ${name.trim()}
Email: ${email.trim()}

Message:
${message.trim()}
      `
    });

    return res.status(200).json({
      success: true,
      message: 'Your message has been sent successfully!'
    });

  } catch (error) {
    console.error('Contact email error:', error.message);

    return res.status(500).json({
      success: false,
      message: 'Unable to send your message. Please try again later.'
    });
  }
});

// =====================================
// PRODUCT APIs
// =====================================

// CREATE PRODUCT - ADMIN
app.post('/api/fakestores', verifyAdmin, async (req, res) => {
  try {
    const products = await Fakestore.insertMany(
      Array.isArray(req.body) ? req.body : [req.body]
    );

    return res.status(201).json({
      success: true,
      count: products.length,
      data: products
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET ALL PRODUCTS
app.get('/api/fakestores', async (req, res) => {
  try {
    const products = await Fakestore.find();

    return res.status(200).json({
      success: true,
      data: products
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// UPDATE PRODUCT - ADMIN
app.put('/api/fakestores/:id', verifyAdmin, async (req, res) => {
  try {
    const product = await Fakestore.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found.'
      });
    }

    return res.json({
      success: true,
      data: product
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// DELETE PRODUCT - ADMIN
app.delete('/api/fakestores/:id', verifyAdmin, async (req, res) => {
  try {
    const product = await Fakestore.findByIdAndDelete(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found.'
      });
    }

    return res.send('Product deleted successfully');

  } catch (error) {
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// =====================================
// VALIDATE COUPON
// =====================================


app.post('/api/coupons/validate', verifyUser, async (req, res) => {
  try {
    const { code, items } = req.body;

    if (!code || typeof code !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'Please enter a coupon code.'
      });
    }

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Your cart is empty.'
      });
    }

    let subtotalAmount = 0;
    const productIds = [];

    for (const item of items) {
      const quantity = Number(item.quantity);

      if (
        !item.productId ||
        !Number.isInteger(quantity) ||
        quantity < 1
      ) {
        return res.status(400).json({
          success: false,
          message: 'Invalid cart item.'
        });
      }

      productIds.push(item.productId);
    }

    const products = await Fakestore.find({
      _id: { $in: productIds }
    });

    if (products.length !== new Set(productIds).size) {
      return res.status(400).json({
        success: false,
        message: 'One or more products are unavailable.'
      });
    }

    const productMap = new Map(
      products.map(product => [
        product._id.toString(),
        product
      ])
    );

    for (const item of items) {
      const product = productMap.get(item.productId.toString());

      if (!product || !Number.isFinite(Number(product.price))) {
        return res.status(400).json({
          success: false,
          message: 'Invalid product price.'
        });
      }

      subtotalAmount +=
        Number(product.price) * Number(item.quantity);
    }

    subtotalAmount = Math.round(subtotalAmount * 100) / 100;

    const normalizedCode = code.trim().toUpperCase();

    const coupon = await Coupon.findOne({
      code: normalizedCode
    });

    if (!coupon || !coupon.isActive) {
      return res.status(404).json({
        success: false,
        message: 'Invalid coupon code.'
      });
    }

    // Read raw MongoDB expiry value to handle both
    // BSON Date and an accidentally stored {$date: ...} object.
    const rawCoupon = await Coupon.collection.findOne(
      { code: normalizedCode },
      { projection: { expiresAt: 1 } }
    );

    const rawExpiry = rawCoupon?.expiresAt;

    if (rawExpiry !== null && rawExpiry !== undefined) {
      const expiryValue =
        rawExpiry && typeof rawExpiry === 'object' &&
        !(rawExpiry instanceof Date) &&
        rawExpiry.$date
          ? rawExpiry.$date
          : rawExpiry;

      const expiryDate = new Date(expiryValue);

      if (Number.isNaN(expiryDate.getTime())) {
        return res.status(400).json({
          success: false,
          message: 'Invalid coupon expiry date.'
        });
      }

      if (expiryDate < new Date()) {
        return res.status(400).json({
          success: false,
          message: 'This coupon has expired.'
        });
      }
    }

    if (
      coupon.usageLimit !== null &&
      coupon.usedCount >= coupon.usageLimit
    ) {
      return res.status(400).json({
        success: false,
        message: 'Coupon usage limit reached.'
      });
    }

    if (subtotalAmount < coupon.minOrderAmount) {
      return res.status(400).json({
        success: false,
        message: `Minimum order amount is ₹${coupon.minOrderAmount}.`
      });
    }

    let discountAmount;

    if (coupon.discountType === 'percentage') {
      discountAmount =
        subtotalAmount * coupon.discountValue / 100;

      if (coupon.maxDiscount !== null) {
        discountAmount = Math.min(
          discountAmount,
          coupon.maxDiscount
        );
      }
    } else {
      discountAmount = Math.min(
        coupon.discountValue,
        subtotalAmount
      );
    }

    discountAmount = Math.round(discountAmount * 100) / 100;

    return res.status(200).json({
      success: true,
      message: 'Coupon applied successfully!',
      data: {
        code: coupon.code,
        subtotalAmount,
        discountAmount,
        finalAmount: Math.round(
          (subtotalAmount - discountAmount) * 100
        ) / 100
      }
    });

  } catch (error) {
    console.error('Coupon validation error:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to validate coupon.'
    });
  }
});


// =====================================
// PLACE ORDER - DEMO PAYMENT
// =====================================


app.post('/api/orders', verifyUser, async (req, res) => {
  let reservedCoupon = null;

  try {
    const {
      customer,
      items,
      paymentMethod = 'COD',
      paymentSuccessful,
      couponCode = ''
    } = req.body;

    // VALIDATE CUSTOMER DETAILS
    if (
      !customer?.name?.trim() ||
      !customer?.phone?.trim() ||
      !customer?.address?.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all delivery details.'
      });
    }

    if (!/^[0-9+\-\s()]{7,20}$/.test(customer.phone.trim())) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid phone number.'
      });
    }

    if (!req.user.email) {
      return res.status(400).json({
        success: false,
        message: 'Your account email is unavailable.'
      });
    }

    // VALIDATE PAYMENT METHOD
    const allowedPaymentMethods = [
      'COD',
      'UPI',
      'Debit Card',
      'Credit Card'
    ];

    if (!allowedPaymentMethods.includes(paymentMethod)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid payment method.'
      });
    }

    // ONLINE DEMO PAYMENT VALIDATION
    if (
      paymentMethod !== 'COD' &&
      paymentSuccessful !== true
    ) {
      return res.status(400).json({
        success: false,
        paymentFailed: true,
        message: 'Demo payment was unsuccessful. No order was placed.'
      });
    }

    // VALIDATE CART ITEMS
    if (
      !Array.isArray(items) ||
      items.length === 0 ||
      items.length > 50
    ) {
      return res.status(400).json({
        success: false,
        message: 'Your cart is empty or contains too many items.'
      });
    }

    const verifiedItems = [];
    let subtotalAmount = 0;

    // VERIFY PRODUCTS AND PRICES FROM DATABASE
    for (const item of items) {
      const productId = item.productId || item._id || item.id;
      const quantity = Number(item.quantity || 1);

      if (
        productId === undefined ||
        !Number.isInteger(quantity) ||
        quantity < 1 ||
        quantity > 99
      ) {
        return res.status(400).json({
          success: false,
          message: 'Invalid product or quantity.'
        });
      }

      let product = null;

      if (mongoose.Types.ObjectId.isValid(String(productId))) {
        product = await Fakestore.findById(productId);
      } else if (
        Number.isSafeInteger(Number(productId)) &&
        Number(productId) > 0
      ) {
        product = await Fakestore.findOne({
          id: Number(productId)
        });
      }

      if (!product) {
        return res.status(404).json({
          success: false,
          message: `Product not found: ${productId}`
        });
      }

      const price = Number(product.price);

      if (!Number.isFinite(price) || price < 0) {
        return res.status(400).json({
          success: false,
          message: 'Invalid product price.'
        });
      }

      verifiedItems.push({
        productId: product._id,
        title: product.title,
        image: product.image || '',
        price,
        quantity
      });

      subtotalAmount += price * quantity;
    }

    subtotalAmount = Math.round(subtotalAmount * 100) / 100;

    // VALIDATE COUPON AGAIN USING DATABASE AMOUNT
    let discountAmount = 0;
    let finalCouponCode = '';

    if (couponCode) {
      if (
        typeof couponCode !== 'string' ||
        !couponCode.trim()
      ) {
        return res.status(400).json({
          success: false,
          message: 'Invalid coupon code.'
        });
      }

      const coupon = await Coupon.findOne({
        code: couponCode.trim().toUpperCase()
      });

      if (!coupon || !coupon.isActive) {
        return res.status(400).json({
          success: false,
          message: 'Invalid coupon code.'
        });
      }

      if (coupon.expiresAt) {
  const expiryDate = new Date(
    coupon.expiresAt.$date || coupon.expiresAt
  );

  if (
    !Number.isNaN(expiryDate.getTime()) &&
    expiryDate < new Date()
  ) {
    return res.status(400).json({
      success: false,
      message: 'This coupon has expired.'
    });
  }
}
      if (
        coupon.usageLimit !== null &&
        coupon.usedCount >= coupon.usageLimit
      ) {
        return res.status(400).json({
          success: false,
          message: 'Coupon usage limit reached.'
        });
      }

      if (subtotalAmount < coupon.minOrderAmount) {
        return res.status(400).json({
          success: false,
          message: `Minimum order amount is ₹${coupon.minOrderAmount}.`
        });
      }

      if (coupon.discountType === 'percentage') {
        discountAmount =
          subtotalAmount * coupon.discountValue / 100;

        if (coupon.maxDiscount !== null) {
          discountAmount = Math.min(
            discountAmount,
            coupon.maxDiscount
          );
        }
      } else {
        discountAmount = Math.min(
          coupon.discountValue,
          subtotalAmount
        );
      }

      discountAmount = Math.round(discountAmount * 100) / 100;
      finalCouponCode = coupon.code;
      reservedCoupon = coupon;
    }

    // CALCULATE FINAL AMOUNT
    const totalAmount = Math.round(
      (subtotalAmount - discountAmount) * 100
    ) / 100;

    // CREATE ORDER
    const order = await Order.create({
      userId: req.user.uid,

      customer: {
        name: customer.name.trim(),
        email: req.user.email,
        phone: customer.phone.trim(),
        address: customer.address.trim()
      },

      items: verifiedItems,

      subtotalAmount,
      couponCode: finalCouponCode,
      discountAmount,
      totalAmount,

      paymentMethod,

      paymentStatus:
        paymentMethod === 'COD'
          ? 'Demo - Not Paid'
          : 'Demo - Paid',

      orderStatus: 'Placed'
    });

    // INCREASE COUPON USAGE AFTER SUCCESSFUL ORDER
    if (reservedCoupon) {
      await Coupon.updateOne(
        { _id: reservedCoupon._id },
        { $inc: { usedCount: 1 } }
      );
    }

    return res.status(201).json({
      success: true,
      message: 'Demo order placed successfully!',
      data: order
    });

  } catch (error) {
    console.error('Place order error:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to place your order. Please try again.'
    });
  }
});


// =====================================
// GET MY ORDERS
// =====================================

app.get('/api/orders/my-orders', verifyUser, async (req, res) => {
  try {
    const orders = await Order.find({
      userId: req.user.uid
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: orders.length,
      data: orders
    });

  } catch (error) {
    console.error('Fetch my orders error:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to fetch your orders.'
    });
  }
});

// =====================================
// GET SINGLE ORDER DETAILS
// =====================================

app.get('/api/orders/:id', verifyUser, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid order ID.'
      });
    }

    const order = await Order.findOne({
      _id: req.params.id,
      userId: req.user.uid
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found.'
      });
    }

    return res.status(200).json({
      success: true,
      data: order
    });

  } catch (error) {
    console.error('Order details error:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to fetch order details.'
    });
  }
});

// =====================================
// CANCEL ORDER
// =====================================

app.patch('/api/orders/:id/cancel', verifyUser, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid order ID.'
      });
    }

    const order = await Order.findOne({
      _id: req.params.id,
      userId: req.user.uid
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found.'
      });
    }

    if (order.orderStatus !== 'Placed') {
      return res.status(400).json({
        success: false,
        message: 'Only newly placed orders can be cancelled.'
      });
    }

    order.orderStatus = 'Cancelled';
    await order.save();

    return res.status(200).json({
      success: true,
      message: 'Demo order cancelled successfully.',
      data: order
    });

  } catch (error) {
    console.error('Cancel order error:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to cancel order.'
    });
  }
});

// =====================================
// ADMIN - GET ALL ORDERS
// =====================================

app.get('/api/orders/admin/all', verifyAdmin, async (req, res) => {
  try {
    const orders = await Order.find()
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: orders.length,
      data: orders
    });

  } catch (error) {
    console.error('Admin fetch orders error:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to fetch orders.'
    });
  }
});

// =====================================
// ADMIN - UPDATE ORDER STATUS
// =====================================

app.patch('/api/orders/:id/status', verifyAdmin, async (req, res) => {
  try {
    const { status } = req.body;

    const allowedStatuses = [
      'Processing',
      'Shipped',
      'Delivered'
    ];

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid order ID.'
      });
    }

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid order status.'
      });
    }

    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found.'
      });
    }

    const nextStatus = {
      Placed: 'Processing',
      Processing: 'Shipped',
      Shipped: 'Delivered'
    };

    if (nextStatus[order.orderStatus] !== status) {
      return res.status(400).json({
        success: false,
        message: `Cannot change ${order.orderStatus} to ${status}.`
      });
    }

    order.orderStatus = status;
    await order.save();

    return res.status(200).json({
      success: true,
      message: `Order status updated to ${status}.`,
      data: order
    });

  } catch (error) {
    console.error('Admin update order error:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to update order status.'
    });
  }
});

// =====================================
// ADD OR UPDATE PRODUCT REVIEW
// =====================================

app.post('/api/reviews', verifyUser, async (req, res) => {
  try {
    const { productId, rating, comment } = req.body;

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid product ID.'
      });
    }

    const numericRating = Number(rating);

    if (
      !Number.isInteger(numericRating) ||
      numericRating < 1 ||
      numericRating > 5
    ) {
      return res.status(400).json({
        success: false,
        message: 'Rating must be between 1 and 5.'
      });
    }

    if (
      typeof comment !== 'string' ||
      comment.trim().length < 3 ||
      comment.trim().length > 500
    ) {
      return res.status(400).json({
        success: false,
        message: 'Review must contain between 3 and 500 characters.'
      });
    }

    const product = await Fakestore.findById(productId);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found.'
      });
    }

    const userId = req.user.uid;
    const userName =
      req.user.name || req.user.email || 'Customer';

    const review = await Review.findOneAndUpdate(
      {
        productId,
        userId
      },
      {
        $set: {
          userName,
          rating: numericRating,
          comment: comment.trim()
        }
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true
      }
    );

    return res.status(200).json({
      success: true,
      message: 'Your review has been submitted successfully!',
      data: review
    });

  } catch (error) {
    console.error('Submit review error:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to submit your review.'
    });
  }
});

// =====================================
// GET ALL REVIEWS FOR A PRODUCT
// =====================================

app.get('/api/reviews/:productId', async (req, res) => {
  try {
    const { productId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid product ID.'
      });
    }

    const product = await Fakestore.findById(productId);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found.'
      });
    }

    const reviews = await Review.find({
      productId
    }).sort({ createdAt: -1 });

    const reviewCount = reviews.length;

    const averageRating = reviewCount > 0
      ? Number(
          (
            reviews.reduce((total, review) => total + review.rating, 0) /
            reviewCount
          ).toFixed(1)
        )
      : 0;

    return res.status(200).json({
      success: true,
      count: reviewCount,
      averageRating,
      data: reviews
    });

  } catch (error) {
    console.error('Fetch reviews error:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to fetch product reviews.'
    });
  }
});

// =====================================
// HEALTH CHECK
// =====================================

app.get('/', (req, res) => {
  res.send('E-Commerce Backend is running!');
});

// =====================================
// DATABASE CONNECTION & SERVER
// =====================================

mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('Database connected successfully!');

    app.listen(port, () => {
      console.log(`Server running on port ${port}`);
    });
  })
  .catch((error) => {
    console.error('Database connection failed:', error);
    process.exit(1);
  });
