import React from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import './Wishlist.css';

const Wishlist = () => {
  const navigate = useNavigate();
  const { wishlist = [], setWishlist, setCart } = useOutletContext();

  const removeFromWishlist = (productId) => {
    setWishlist(prev =>
      prev.filter(item => String(item._id || item.id) !== String(productId))
    );
  };

  const addToCart = (product) => {
    setCart(prev => [...prev, product]);
    alert(`${product.title} added to cart!`);
  };

  return (
    <div className="wishlist-container">
      <div className="wishlist-header">
        <div>
          <h2>My Wishlist ❤️</h2>
          <p className="wishlist-subtitle">
            Your favourite products, all in one place.
          </p>
        </div>

        <div className="wishlist-header-actions">
          <button
            className="wishlist-back-profile-btn"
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

      {wishlist.length === 0 ? (
        <div className="wishlist-empty">
          <h3>Your wishlist is empty ❤️</h3>
          <p>Save products you love and find them here.</p>
          <button onClick={() => navigate('/home')}>
            Explore Products
          </button>
        </div>
      ) : (
        <div className="wishlist-grid">
          {wishlist.map(product => (
            <div
              className="wishlist-card"
              key={product._id || product.id}
            >
              <img
                src={product.image}
                alt={product.title}
                onError={e => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = '/no-image.png';
                }}
              />

              <div className="wishlist-card-info">
                <h3>{product.title}</h3>
                <p className="wishlist-price">₹{product.price}</p>

                <button
                  className="wishlist-cart-btn"
                  onClick={() => addToCart(product)}
                >
                  Add to Cart
                </button>

                <button
                  className="wishlist-remove-btn"
                  onClick={() =>
                    removeFromWishlist(product._id || product.id)
                  }
                >
                  Remove ❤️
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Wishlist;