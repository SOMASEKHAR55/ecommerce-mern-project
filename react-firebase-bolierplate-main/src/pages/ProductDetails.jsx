
import React, { useEffect, useState } from 'react';
import {
  useParams,
  useNavigate,
  useOutletContext
} from 'react-router-dom';
import { auth } from '../firebase';
import './ProductDetails.css';
import API_BASE_URL from '../api';
const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { setCart } = useOutletContext();

  const [product, setProduct] = useState(null);
  const [allProducts, setAllProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Review states
  const [reviews, setReviews] = useState([]);
  const [averageRating, setAverageRating] = useState(0);
  const [reviewCount, setReviewCount] = useState(0);
  const [reviewLoading, setReviewLoading] = useState(true);

  const [selectedRating, setSelectedRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [reviewMessage, setReviewMessage] = useState('');
  const [reviewError, setReviewError] = useState('');

  // Fetch product reviews
  const fetchReviews = async (productId) => {
    try {
      setReviewLoading(true);
      setReviewError('');

      const response = await fetch(
        `${API_BASE_URL}/api/reviews/${productId}`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Unable to fetch reviews.');
      }

      setReviews(data.data || []);
      setAverageRating(data.averageRating || 0);
      setReviewCount(data.count || 0);

    } catch (err) {
      setReviewError(err.message);
    } finally {
      setReviewLoading(false);
    }
  };

  // Fetch product details and all products
  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        setError('');

        const response = await fetch(
          `${API_BASE_URL}/api/fakestores`
        );

        if (!response.ok) {
          throw new Error('Unable to fetch products');
        }

        const data = await response.json();
        const productList = data.data || [];

        setAllProducts(productList);

        const foundProduct = productList.find(
          item => String(item._id || item.id) === String(id)
        );

        if (!foundProduct) {
          throw new Error('Product not found');
        }

        setProduct(foundProduct);

        if (foundProduct._id) {
          await fetchReviews(foundProduct._id);
        } else {
          setReviewLoading(false);
        }

      } catch (err) {
        setError(err.message);
        setReviewLoading(false);
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  // Save product to Recently Viewed history
  useEffect(() => {
    if (!product) return;

    try {
      const storedHistory = JSON.parse(
        localStorage.getItem('recentlyViewedProducts') || '[]'
      );

      const savedProducts = Array.isArray(storedHistory)
        ? storedHistory
        : [];

      const productId = String(product._id || product.id);

      const updatedHistory = [
        product,
        ...savedProducts.filter(
          item =>
            String(item._id || item.id) !== productId
        )
      ].slice(0, 8);

      localStorage.setItem(
        'recentlyViewedProducts',
        JSON.stringify(updatedHistory)
      );

      console.log('Recently Viewed Saved:', updatedHistory);

    } catch (err) {
      console.error(
        'Unable to save recently viewed product:',
        err
      );
    }
  }, [product]);

  // Related products
  const relatedProducts = product
    ? (() => {
        const otherProducts = allProducts.filter(
          item =>
            String(item._id || item.id) !==
            String(product._id || product.id)
        );

        const sameCategory = otherProducts.filter(
          item =>
            item.category?.trim().toLowerCase() ===
            product.category?.trim().toLowerCase()
        );

        return (
          sameCategory.length > 0
            ? sameCategory
            : otherProducts
        ).slice(0, 4);
      })()
    : [];

  // Add to cart
  const handleAddToCart = () => {
    setCart(prev => [...prev, product]);
    alert(`${product.title} added to cart!`);
  };

  // Submit product review
  const handleSubmitReview = async (e) => {
    e.preventDefault();

    setReviewMessage('');
    setReviewError('');

    if (!selectedRating) {
      setReviewError('Please select a star rating.');
      return;
    }

    if (comment.trim().length < 3) {
      setReviewError('Please write at least 3 characters.');
      return;
    }

    if (comment.trim().length > 500) {
      setReviewError('Review cannot exceed 500 characters.');
      return;
    }

    const currentUser = auth.currentUser;

    if (!currentUser) {
      setReviewError('Please login to submit a review.');
      return;
    }

    try {
      setSubmitting(true);

      const token = await currentUser.getIdToken();

      const response = await fetch(
        `${API_BASE_URL}/api/reviews`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            productId: product._id,
            rating: selectedRating,
            comment: comment.trim()
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Unable to submit review.');
      }

      setReviewMessage(data.message);
      setSelectedRating(0);
      setComment('');

      await fetchReviews(product._id);

    } catch (err) {
      setReviewError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  // Add related product to cart
  const handleAddRelatedToCart = (relatedProduct) => {
    setCart(prev => [...prev, relatedProduct]);
    alert(`${relatedProduct.title} added to cart!`);
  };

  if (loading) {
    return (
      <div className="details-message">
        <h3>Loading product...</h3>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="details-message">
        <h3>{error || 'Product not found'}</h3>
        <button onClick={() => navigate('/home')}>
          Back to Home
        </button>
      </div>
    );
  }

  return (
    <div className="product-details-container">

      <button
        className="back-shopping-btn"
        onClick={() => navigate('/home')}
      >
        ← Continue Shopping
      </button>

      {/* PRODUCT INFORMATION */}
      <div className="product-details">

        <div className="details-image-box">
          <img
            src={product.image?.trim() || '/no-image.png'}
            alt={product.title}
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = '/no-image.png';
            }}
          />
        </div>

        <div className="details-info">

          <span className="details-category">
            {product.category}
          </span>

          <h2>{product.title}</h2>

          <div className="details-rating">
            ⭐ {reviewCount > 0
              ? `${averageRating} / 5 (${reviewCount} reviews)`
              : 'No customer reviews yet'}
          </div>

          <h3 className="details-price">
            ₹{product.price}
          </h3>

          <p className="details-description">
            {product.description}
          </p>

          <button
            className="details-cart-btn"
            onClick={handleAddToCart}
          >
            Add to Cart
          </button>

        </div>
      </div>

      {/* RELATED PRODUCTS SECTION */}
      {relatedProducts.length > 0 && (
        <section className="related-products">

          <div className="related-products-heading">
            <h2>You May Also Like</h2>
            <p>
              Explore more products from this category.
            </p>
          </div>

          <div className="related-products-grid">

            {relatedProducts.map((item) => (
              <div
                className="related-product-card"
                key={item._id || item.id}
              >

                <div className="related-product-image">
                  <img
                    src={item.image?.trim() || '/no-image.png'}
                    alt={item.title}
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = '/no-image.png';
                    }}
                  />
                </div>

                <div className="related-product-info">

                  <span className="related-product-category">
                    {item.category}
                  </span>

                  <h3>{item.title}</h3>

                  <p className="related-product-price">
                    ₹{Number(item.price).toFixed(2)}
                  </p>

                  <div className="related-product-actions">

                    <button
                      onClick={() =>
                        navigate(`/product/${item._id || item.id}`)
                      }
                    >
                      View Details
                    </button>

                    <button
                      onClick={() => handleAddRelatedToCart(item)}
                    >
                      Add to Cart
                    </button>

                  </div>

                </div>
              </div>
            ))}

          </div>
        </section>
      )}

      {/* CUSTOMER REVIEWS SECTION */}
      <section className="product-reviews-section">

        <div className="reviews-heading">
          <h2>Customer Reviews & Ratings</h2>
          <p>
            Real feedback from customers about this product.
          </p>
        </div>

        {/* AVERAGE RATING */}
        <div className="reviews-summary">

          <div className="average-rating-box">
            <h2>{averageRating.toFixed(1)}</h2>

            <div className="average-stars">
              {'★'.repeat(Math.round(averageRating))}
              {'☆'.repeat(5 - Math.round(averageRating))}
            </div>

            <p>
              {reviewCount} customer reviews
            </p>
          </div>

        </div>

        {/* REVIEW FORM */}
        <div className="write-review-box">

          <h3>Write a Review</h3>
          <p>Share your experience with this product.</p>

          <form onSubmit={handleSubmitReview}>

            <label>Your Rating</label>

            <div className="review-star-selector">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  className={
                    star <= selectedRating
                      ? 'review-star active'
                      : 'review-star'
                  }
                  onClick={() => setSelectedRating(star)}
                  aria-label={`Rate ${star} out of 5`}
                >
                  ★
                </button>
              ))}
            </div>

            <label htmlFor="review-comment">
              Your Review
            </label>

            <textarea
              id="review-comment"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Tell others what you think about this product..."
              rows="4"
              maxLength="500"
            />

            <div className="review-character-count">
              {comment.length}/500 characters
            </div>

            {reviewError && (
              <p className="review-error">
                {reviewError}
              </p>
            )}

            {reviewMessage && (
              <p className="review-success">
                {reviewMessage}
              </p>
            )}

            <button
              type="submit"
              className="submit-review-btn"
              disabled={submitting}
            >
              {submitting ? 'Submitting...' : 'Submit Review'}
            </button>

          </form>
        </div>

        {/* EXISTING CUSTOMER REVIEWS */}
        <div className="customer-reviews-list">

          <h3>What Customers Say</h3>

          {reviewLoading ? (
            <p>Loading customer reviews...</p>
          ) : reviews.length === 0 ? (
            <div className="no-reviews">
              <h4>No reviews yet</h4>
              <p>
                Be the first customer to review this product!
              </p>
            </div>
          ) : (
            reviews.map((review) => (
              <div
                className="customer-review-card"
                key={review._id}
              >

                <div className="customer-review-header">

                  <div>
                    <h4>{review.userName}</h4>

                    <span>
                      {review.createdAt
                        ? new Date(review.createdAt).toLocaleDateString()
                        : ''}
                    </span>
                  </div>

                  <div className="customer-review-stars">
                    {'★'.repeat(review.rating)}
                    {'☆'.repeat(5 - review.rating)}
                  </div>

                </div>

                <p>{review.comment}</p>

              </div>
            ))
          )}

        </div>

      </section>

    </div>
  );
};

export default ProductDetails;
