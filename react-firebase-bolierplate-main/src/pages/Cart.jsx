
import React from 'react';
import { useOutletContext, useNavigate } from 'react-router-dom';
import './Cart.css';

const Cart = () => {
  const { cart, setCart } = useOutletContext();
  const navigate = useNavigate();

  const updateQuantity = (index, change) => {
    setCart((prev) =>
      prev
        .map((item, i) => {
          const currentQuantity = item.quantity || 1;

          return {
            ...item,
            quantity:
              i === index
                ? currentQuantity + change
                : currentQuantity,
          };
        })
        .filter((item) => item.quantity > 0)
    );
  };

  const removeProduct = (index) => {
    setCart((prev) => prev.filter((_, i) => i !== index));
  };

  const total = cart.reduce(
    (sum, item) => sum + Number(item.price) * (item.quantity || 1),
    0
  );

  return (
    <div className="cart-container">

      <div className="cart-page-header">
        <h2 className="cart-title">Shopping Cart</h2>

        <div className="cart-header-actions">
          <button
            className="cart-back-profile-btn"
            onClick={() => navigate('/profile')}
          >
            ← Back to Profile
          </button>

          <button
            className="cart-continue-shopping-btn"
            onClick={() => navigate('/home')}
          >
            Continue Shopping
          </button>
        </div>
      </div>

      {cart.length === 0 ? (
        <div className="empty-cart">
          <h3>Your cart is empty</h3>
          <p>Add some products to continue shopping.</p>
        </div>
      ) : (
        <>
          {cart.map((item, index) => (
            <div className="cart-item" key={item._id || item.id || index}>
              <img src={item.image} alt={item.title} />

              <div className="item-details">
                <h4>{item.title}</h4>
                <p>₹{item.price}</p>

                <div className="quantity-controls">
                  <button onClick={() => updateQuantity(index, -1)}>
                    −
                  </button>

                  <span>{item.quantity || 1}</span>

                  <button onClick={() => updateQuantity(index, 1)}>
                    +
                  </button>
                </div>

                <button
                  className="remove-product-btn"
                  onClick={() => removeProduct(index)}
                >
                  Remove
                </button>
              </div>
            </div>
          ))}

          <div className="cart-summary">
            <h3>Total: ₹{total.toFixed(2)}</h3>

            <button
              className="checkout-btn"
              onClick={() => navigate('/checkout')}
            >
              Proceed to Checkout
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default Cart;
