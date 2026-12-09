
import React, { useState } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import { auth } from '../firebase';
import './Checkout.css';
import API_BASE_URL from '../api';

const Checkout = () => {
  const { cart, setCart } = useOutletContext();
  const navigate = useNavigate();

  const currentUser = auth.currentUser;

  const [form, setForm] = useState({
    name: currentUser?.displayName || '',
    phone: '',
    address: ''
  });

  const [paymentMethod, setPaymentMethod] = useState('COD');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [placedOrder, setPlacedOrder] = useState(null);
  const [paymentFailed, setPaymentFailed] = useState(false);

  // COUPON STATES
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponLoading, setCouponLoading] = useState(false);
  const [couponMessage, setCouponMessage] = useState('');

  const total = cart.reduce(
    (sum, item) =>
      sum + Number(item.price) * (item.quantity || 1),
    0
  );

  const discountAmount = appliedCoupon
    ? appliedCoupon.discountAmount
    : 0;

  const finalTotal = Math.max(0, total - discountAmount);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  // APPLY COUPON
  const applyCoupon = async () => {
    setCouponMessage('');

    if (!couponInput.trim()) {
      setCouponMessage('Please enter a coupon code.');
      return;
    }

    if (cart.length === 0) {
      setCouponMessage('Your cart is empty.');
      return;
    }

    const user = auth.currentUser;

    if (!user) {
      navigate('/login');
      return;
    }

    try {
      setCouponLoading(true);

      const token = await user.getIdToken();

      const response = await fetch(
        `${API_BASE_URL}/api/coupons/validate`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            code: couponInput.trim(),
            items: cart.map((item) => ({
              productId: item._id || item.id,
              quantity: item.quantity || 1
            }))
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Invalid coupon.');
      }

      setAppliedCoupon(data.data);
      setCouponInput(data.data.code);
      setCouponMessage(data.message);

    } catch (err) {
      setAppliedCoupon(null);
      setCouponMessage(err.message || 'Unable to apply coupon.');
    } finally {
      setCouponLoading(false);
    }
  };

  // REMOVE COUPON
  const removeCoupon = () => {
    setAppliedCoupon(null);
    setCouponInput('');
    setCouponMessage('Coupon removed.');
  };

  // PLACE ORDER
  const placeOrder = async (paymentSuccessful = null) => {
    setError('');
    setPaymentFailed(false);

    if (
      !form.name.trim() ||
      !form.phone.trim() ||
      !form.address.trim()
    ) {
      setError('Please fill in all delivery details.');
      return;
    }

    if (!/^[0-9]{10}$/.test(form.phone.trim())) {
      setError('Please enter a valid 10-digit phone number.');
      return;
    }

    if (cart.length === 0) {
      setError('Your cart is empty.');
      return;
    }

    const user = auth.currentUser;

    if (!user) {
      navigate('/login');
      return;
    }

    try {
      setLoading(true);

      const token = await user.getIdToken();

      const response = await fetch(
        `${API_BASE_URL}/api/orders`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            customer: form,
            items: cart.map((item) => ({
              productId: item._id || item.id,
              quantity: item.quantity || 1
            })),
            paymentMethod,
            ...(appliedCoupon && {
              couponCode: appliedCoupon.code
            }),
            ...(paymentMethod !== 'COD' && {
              paymentSuccessful
            })
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Unable to place order.');
      }

      setPlacedOrder(data.data);
      setCart([]);

    } catch (err) {
      setError(
        err.message || 'Something went wrong. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (paymentMethod === 'COD') {
      placeOrder();
    }
  };

  const handlePaymentSuccess = () => {
    placeOrder(true);
  };

  const handlePaymentFailure = () => {
    setError('');
    setPaymentFailed(true);
  };

  // ORDER SUCCESS SCREEN
  if (placedOrder) {
    return (
      <div className="checkout-container">
        <div className="checkout-success">
          <h2>Order Placed Successfully!</h2>
          <p>Your demo order has been recorded.</p>

          <p>
            <strong>Order ID:</strong> {placedOrder._id}
          </p>

          <p>
            <strong>Subtotal:</strong> ₹
            {Number(
              placedOrder.subtotalAmount || placedOrder.totalAmount
            ).toFixed(2)}
          </p>

          {Number(placedOrder.discountAmount) > 0 && (
            <p>
              <strong>Coupon Discount:</strong> -₹
              {Number(placedOrder.discountAmount).toFixed(2)}
            </p>
          )}

          {placedOrder.couponCode && (
            <p>
              <strong>Coupon:</strong> {placedOrder.couponCode}
            </p>
          )}

          <p>
            <strong>Total:</strong> ₹
            {Number(placedOrder.totalAmount).toFixed(2)}
          </p>

          <p>
            <strong>Payment Method:</strong> {placedOrder.paymentMethod}
          </p>

          <p>
            <strong>Payment Status:</strong> {placedOrder.paymentStatus}
          </p>

          <p>
            <strong>Order Status:</strong> {placedOrder.orderStatus}
          </p>

          <button onClick={() => navigate('/home')}>
            Continue Shopping
          </button>
        </div>
      </div>
    );
  }

  // PAYMENT FAILURE SCREEN
  if (paymentFailed) {
    return (
      <div className="checkout-container">
        <div className="checkout-failure">
          <div className="payment-failure-icon">✕</div>

          <h2>Payment Failed!</h2>
          <p>Your demo payment was unsuccessful.</p>
          <p>No order has been placed and no money has been deducted.</p>

          <button onClick={() => setPaymentFailed(false)}>
            Try Again
          </button>

          <button
            className="checkout-secondary-button"
            onClick={() => setPaymentMethod('COD')}
          >
            Choose Cash on Delivery
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="checkout-container">
      <h2>Checkout</h2>

      <p className="checkout-notice">
        Demo Project – No real payments or deliveries.
      </p>

      <form onSubmit={handleSubmit} className="checkout-form">

        <label>Full Name</label>
        <input
          type="text"
          name="name"
          placeholder="Enter your full name"
          value={form.name}
          onChange={handleChange}
        />

        <label>Phone Number</label>
        <input
          type="tel"
          name="phone"
          placeholder="Enter your 10-digit phone number"
          value={form.phone}
          onChange={handleChange}
        />

        <label>Delivery Address</label>
        <textarea
          name="address"
          rows="4"
          placeholder="Enter your complete delivery address"
          value={form.address}
          onChange={handleChange}
        />

        {/* COUPON SECTION */}
        <div className="checkout-coupon">
          <h3>Apply Coupon</h3>

          <div className="coupon-input-group">
            <input
              type="text"
              placeholder="Enter coupon code"
              value={couponInput}
              onChange={(e) => {
                setCouponInput(e.target.value.toUpperCase());
                setCouponMessage('');
                setAppliedCoupon(null);
              }}
              disabled={couponLoading}
            />

            {appliedCoupon ? (
              <button
                type="button"
                onClick={removeCoupon}
                disabled={couponLoading}
              >
                Remove
              </button>
            ) : (
              <button
                type="button"
                onClick={applyCoupon}
                disabled={couponLoading || !couponInput.trim()}
              >
                {couponLoading ? 'Applying...' : 'Apply'}
              </button>
            )}
          </div>

          {couponMessage && (
            <p
              className={
                appliedCoupon
                  ? 'coupon-success-message'
                  : 'coupon-error-message'
              }
            >
              {couponMessage}
            </p>
          )}
        </div>

        {/* PAYMENT SECTION */}
        <div className="checkout-payment">
          <h3>Select Payment Method</h3>

          <div className="payment-options">
            {[
              {
                value: 'COD',
                label: 'Cash on Delivery',
                description: 'Pay when your order arrives'
              },
              {
                value: 'UPI',
                label: 'UPI',
                description: 'Demo UPI payment'
              },
              {
                value: 'Debit Card',
                label: 'Debit Card',
                description: 'Demo debit card payment'
              },
              {
                value: 'Credit Card',
                label: 'Credit Card',
                description: 'Demo credit card payment'
              }
            ].map((method) => (
              <label
                key={method.value}
                className={`payment-option ${
                  paymentMethod === method.value ? 'selected' : ''
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value={method.value}
                  checked={paymentMethod === method.value}
                  onChange={() => {
                    setPaymentMethod(method.value);
                    setError('');
                  }}
                />

                <span className="payment-option-content">
                  <strong>{method.label}</strong>
                  <small>{method.description}</small>
                </span>
              </label>
            ))}
          </div>

          <small className="payment-demo-note">
            Demo simulation only. Do not enter actual payment details.
          </small>
        </div>

        {/* ORDER SUMMARY */}
        <div className="checkout-total">
          <h3>Order Summary</h3>

          <p>
            Subtotal: ₹{total.toFixed(2)}
          </p>

          {appliedCoupon && (
            <p>
              Coupon Discount: -₹{discountAmount.toFixed(2)}
            </p>
          )}

          <h3>
            Order Total: ₹{finalTotal.toFixed(2)}
          </h3>
        </div>

        {error && (
          <p className="checkout-error">{error}</p>
        )}

        {paymentMethod === 'COD' ? (
          <button
            type="submit"
            disabled={loading || cart.length === 0}
          >
            {loading ? 'Placing Order...' : 'Place Order'}
          </button>
        ) : (
          <div className="demo-payment-actions">
            <p className="demo-payment-heading">
              Choose a demo payment result:
            </p>

            <button
              type="button"
              onClick={handlePaymentSuccess}
              disabled={loading || cart.length === 0}
            >
              {loading
                ? 'Processing...'
                : 'Simulate Successful Payment'}
            </button>

            <button
              type="button"
              className="payment-fail-button"
              onClick={handlePaymentFailure}
              disabled={loading || cart.length === 0}
            >
              Simulate Failed Payment
            </button>
          </div>
        )}
      </form>
    </div>
  );
};

export default Checkout;
