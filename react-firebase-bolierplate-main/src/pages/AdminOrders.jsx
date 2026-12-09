
import React, { useEffect, useState } from 'react';
import { auth } from '../firebase';
import './AdminOrders.css';
import API_BASE_URL from '../api';
const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingId, setUpdatingId] = useState('');

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError('');

      const user = auth.currentUser;

      if (!user) {
        setError('Please login as admin.');
        return;
      }

      const token = await user.getIdToken();

      const response = await fetch(
        `${API_BASE_URL}/api/orders/admin/all`,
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

  const getNextStatus = (status) => {
    const next = {
      Placed: 'Processing',
      Processing: 'Shipped',
      Shipped: 'Delivered'
    };

    return next[status] || null;
  };

  const updateStatus = async (orderId, currentStatus) => {
    const nextStatus = getNextStatus(currentStatus);

    if (!nextStatus) return;

    try {
      setUpdatingId(orderId);
      setError('');

      const user = auth.currentUser;
      const token = await user.getIdToken();

      const response = await fetch(
        `${API_BASE_URL}/api/orders/${orderId}/status`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            status: nextStatus
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Unable to update order status.');
      }

      await fetchOrders();
    } catch (err) {
      setError(err.message || 'Unable to update status.');
    } finally {
      setUpdatingId('');
    }
  };

  if (loading) {
    return <div className="admin-orders-container"><h2>Loading orders...</h2></div>;
  }

  return (
    <div className="admin-orders-container">
      <div className="admin-orders-header">
        <div>
          <h2>Order Management</h2>
          <p>View and manage customer orders</p>
        </div>

        <button onClick={fetchOrders}>Refresh Orders</button>
      </div>

      {error && <p className="admin-orders-error">{error}</p>}

      <div className="admin-orders-summary">
        <div>
          <span>Total Orders</span>
          <strong>{orders.length}</strong>
        </div>

        <div>
          <span>Placed</span>
          <strong>{orders.filter(o => o.orderStatus === 'Placed').length}</strong>
        </div>

        <div>
          <span>Processing</span>
          <strong>{orders.filter(o => o.orderStatus === 'Processing').length}</strong>
        </div>

        <div>
          <span>Delivered</span>
          <strong>{orders.filter(o => o.orderStatus === 'Delivered').length}</strong>
        </div>
      </div>

      {orders.length === 0 ? (
        <div className="admin-no-orders">
          <h3>No customer orders yet</h3>
          <p>New orders will appear here when customers place them.</p>
        </div>
      ) : (
        orders.map((order) => (
          <div className="admin-order-card" key={order._id}>
            <div className="admin-order-top">
              <div>
                <h3>Order #{order._id}</h3>
                <p>{new Date(order.createdAt).toLocaleString()}</p>
              </div>

              <span className={`admin-order-status ${order.orderStatus?.toLowerCase()}`}>
                {order.orderStatus}
              </span>
            </div>

            <div className="admin-customer-details">
              <h4>Customer Details</h4>
              <p><strong>Name:</strong> {order.customer?.name}</p>
              <p><strong>Email:</strong> {order.customer?.email}</p>
              <p><strong>Phone:</strong> {order.customer?.phone}</p>
              <p><strong>Address:</strong> {order.customer?.address}</p>
            </div>

            <div className="admin-order-products">
              <h4>Ordered Products</h4>

              {order.items.map((item, index) => (
                <div className="admin-order-product" key={item._id || index}>
                  <img src={item.image} alt={item.title} />

                  <div>
                    <strong>{item.title}</strong>
                    <p>₹{Number(item.price).toFixed(2)} × {item.quantity}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="admin-order-bottom">
              <div>
                <p><strong>Total:</strong> ₹{Number(order.totalAmount).toFixed(2)}</p>
                <p>Payment: {order.paymentMethod} (Demo)</p>
                <p>Payment Status: {order.paymentStatus}</p>
              </div>

              {getNextStatus(order.orderStatus) && (
                <button
                  onClick={() => updateStatus(order._id, order.orderStatus)}
                  disabled={updatingId === order._id}
                >
                  {updatingId === order._id
                    ? 'Updating...'
                    : `Move to ${getNextStatus(order.orderStatus)}`}
                </button>
              )}
            </div>
          </div>
        ))
      )}
    </div>
  );
};

export default AdminOrders;
