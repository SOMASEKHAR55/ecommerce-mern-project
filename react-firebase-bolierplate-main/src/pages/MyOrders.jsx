
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { auth } from '../firebase';
import './MyOrders.css';
import API_BASE_URL from '../api';
const MyOrders = () => {
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancellingId, setCancellingId] = useState('');

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError('');

      const user = auth.currentUser;

      if (!user) {
        setError('Please login to view your orders.');
        return;
      }

      const token = await user.getIdToken();

      const response = await fetch(
        `${API_BASE_URL}/api/orders/my-orders`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Unable to fetch orders.');
      }

      setOrders(data.data || []);
    } catch (err) {
      setError(err.message || 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const cancelOrder = async (orderId) => {
    const confirmed = window.confirm(
      'Are you sure you want to cancel this order?'
    );

    if (!confirmed) return;

    try {
      setCancellingId(orderId);
      setError('');

      const user = auth.currentUser;
      const token = await user.getIdToken();

      const response = await fetch(
        `${API_BASE_URL}/api/orders/${orderId}/cancel`,
        {
          method: 'PATCH',
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Unable to cancel order.');
      }

      await fetchOrders();
    } catch (err) {
      setError(err.message || 'Unable to cancel order.');
    } finally {
      setCancellingId('');
    }
  };

  if (loading) {
    return (
      <div className="my-orders-container">
        <h2>Loading your orders...</h2>
      </div>
    );
  }

  return (
    <div className="my-orders-container">

      <div className="orders-page-header">
        <h2>My Orders</h2>

        <div className="orders-header-actions">
          <button
            className="back-to-profile-btn"
            onClick={() => navigate('/profile')}
          >
            ← Back to Profile
          </button>

          <button
            className="continue-shopping-btn"
            onClick={() => navigate('/home')}
          >
            Continue Shopping
          </button>
        </div>
      </div>

      {error && <p className="orders-error">{error}</p>}

      {orders.length === 0 ? (
        <div className="no-orders">
          <h3>No orders found</h3>
          <p>Your placed orders will appear here.</p>
        </div>
      ) : (
        orders.map((order) => (
          <div className="order-card" key={order._id}>
            <div className="order-header">
              <div>
                <h3>Order #{order._id}</h3>
                <p>
                  {new Date(order.createdAt).toLocaleString()}
                </p>
              </div>

              <span
                className={`order-status ${order.orderStatus?.toLowerCase()}`}
              >
                {order.orderStatus}
              </span>
            </div>

            <div className="order-items">
              {order.items.map((item, index) => (
                <div className="order-item" key={item._id || index}>
                  <img src={item.image} alt={item.title} />

                  <div>
                    <h4>{item.title}</h4>
                    <p>₹{Number(item.price).toFixed(2)}</p>
                    <p>Quantity: {item.quantity}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="order-footer">
              <div>
                <p>
                  <strong>Total:</strong> ₹
                  {Number(order.totalAmount).toFixed(2)}
                </p>

                <p>
                  <strong>Payment Method:</strong>{' '}
                  {order.paymentMethod || 'COD'}
                </p>

                <p>
                  <strong>Payment Status:</strong>{' '}
                  {order.paymentStatus || 'Demo - Not Paid'}
                </p>
              </div>

              {order.orderStatus === 'Placed' && (
                <button
                  onClick={() => cancelOrder(order._id)}
                  disabled={cancellingId === order._id}
                >
                  {cancellingId === order._id
                    ? 'Cancelling...'
                    : 'Cancel Order'}
                </button>
              )}
            </div>
          </div>
        ))
      )}
    </div>
  );
};

export default MyOrders;
