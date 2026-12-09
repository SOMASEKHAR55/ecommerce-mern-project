
import React, { useEffect, useState } from 'react';
import { useOutletContext, useNavigate } from 'react-router-dom';
import './Home.css';
import API_BASE_URL from '../api';

/* ==============================
   PRODUCT SKELETON COMPONENT
================================ */

const ProductSkeleton = () => (
  <div className="skeleton-product-card">
    <div className="skeleton skeleton-product-image" />
    <div className="skeleton skeleton-category" />
    <div className="skeleton skeleton-title" />
    <div className="skeleton skeleton-price" />
    <div className="skeleton skeleton-button" />
    <div className="skeleton skeleton-button secondary" />
  </div>
);

const HomeSkeleton = () => (
  <div className="home-container home-skeleton">

    <div className="skeleton-home-heading">
      <div className="skeleton skeleton-eyebrow" />
      <div className="skeleton skeleton-main-title" />
      <div className="skeleton skeleton-description" />
    </div>

    <div className="skeleton skeleton-banner" />

    <section className="skeleton-category-section">
      <div className="skeleton skeleton-section-title" />
      <div className="skeleton skeleton-section-description" />

      <div className="skeleton-category-grid">
        {[1, 2, 3, 4].map(item => (
          <div className="skeleton skeleton-category-card" key={item} />
        ))}
      </div>
    </section>

    <div className="skeleton-benefits">
      {[1, 2, 3, 4].map(item => (
        <div className="skeleton skeleton-benefit" key={item} />
      ))}
    </div>

    <div className="skeleton skeleton-search" />

    <div className="skeleton-filter-row">
      {[1, 2, 3, 4].map(item => (
        <div className="skeleton skeleton-filter" key={item} />
      ))}
    </div>

    <div className="skeleton skeleton-section-title product-skeleton-heading" />

    <div className="skeleton-product-grid">
      {Array.from({ length: 8 }).map((_, index) => (
        <ProductSkeleton key={index} />
      ))}
    </div>

  </div>
);


/* ==============================
   PRODUCT SLIDER
================================ */

const ProductSlider = ({
  title,
  subtitle,
  products,
  navigate,
  wishlist,
  onAddToCart,
  onToggleWishlist
}) => {
  if (!products.length) return null;

  return (
    <section className="deal-section">
      <div className="deal-section-heading">
        <div>
          <h2>{title}</h2>
          <p>{subtitle}</p>
        </div>
        <span>{products.length} Products</span>
      </div>

      <div className="deal-slider">
        {products.map(product => {
          const productId = product._id || product.id;

          const isWishlisted = wishlist.some(
            item => String(item._id || item.id) === String(productId)
          );

          const discount =
            Number(product.discountPercentage) ||
            (Number(product.originalPrice) > Number(product.price)
              ? Math.round(
                  ((Number(product.originalPrice) - Number(product.price)) /
                    Number(product.originalPrice)) * 100
                )
              : 0);

          return (
            <div className="deal-card" key={productId}>
              <div className="deal-image">
                {discount > 0 && (
                  <span className="deal-discount">{discount}% OFF</span>
                )}

                <button
                  className="deal-wishlist"
                  onClick={() => onToggleWishlist(product)}
                  aria-label="Toggle wishlist"
                >
                  {isWishlisted ? '❤️' : '🤍'}
                </button>

                <img
                  src={product.image?.trim() || '/no-image.png'}
                  alt={product.title}
                  loading="lazy"
                  onError={e => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = '/no-image.png';
                  }}
                />
              </div>

              <div className="deal-card-info">
                <p className="deal-category">{product.category}</p>
                <h3>{product.title}</h3>

                <div className="deal-prices">
                  <strong>₹{product.price}</strong>
                  {Number(product.originalPrice) > Number(product.price) && (
                    <del>₹{product.originalPrice}</del>
                  )}
                </div>

                <button
                  className="deal-view-btn"
                  onClick={() => navigate(`/product/${productId}`)}
                >
                  View Product
                </button>

                <button
                  className="deal-cart-btn"
                  onClick={() => onAddToCart(product)}
                >
                  Add to Cart
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};


/* ==============================
   OFFER CAROUSEL
================================ */

const OfferCarousel = () => {
  const [activeSlide, setActiveSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const offers = [
    {
      eyebrow: 'MEGA FASHION SALE',
      title: 'Upgrade Your Style',
      description: 'Discover your favourite fashion at exciting prices.',
      highlight: 'UP TO 50% OFF',
      button: 'Explore Deals',
      background: 'offer-slide-purple'
    },
    {
      eyebrow: 'BUDGET SHOPPING',
      title: 'Style Under ₹299',
      description: 'Amazing fashion finds without stretching your budget.',
      highlight: 'STARTING ₹199',
      button: 'Shop Now',
      background: 'offer-slide-orange'
    },
    {
      eyebrow: 'FESTIVE COLLECTION',
      title: 'Celebrate In Style',
      description: 'Find the perfect look for every special occasion.',
      highlight: 'SPECIAL OFFERS',
      button: 'Discover More',
      background: 'offer-slide-dark'
    }
  ];

  useEffect(() => {
    if (isPaused) return;

    const interval = setInterval(() => {
      setActiveSlide(prev => (prev + 1) % offers.length);
    }, 4000);

    return () => clearInterval(interval);
  }, [isPaused, offers.length]);

  const currentOffer = offers[activeSlide];

  return (
    <section
      className="offer-carousel"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className={`offer-slide ${currentOffer.background}`}>
        <div className="offer-content" key={activeSlide}>
          <span className="offer-eyebrow">
            {currentOffer.eyebrow}
          </span>

          <h1>{currentOffer.title}</h1>
          <p>{currentOffer.description}</p>

          <strong className="offer-highlight">
            {currentOffer.highlight}
          </strong>

          <button
            onClick={() => {
              document.querySelector('.home-deals-container')
                ?.scrollIntoView({ behavior: 'smooth' });
            }}
          >
            {currentOffer.button} →
          </button>
        </div>

        <div className="offer-decoration">
          <span>FASHION</span>
          <strong>SALE</strong>
          <span>NEW COLLECTION</span>
        </div>
      </div>

      <div className="offer-dots">
        {offers.map((offer, index) => (
          <button
            key={index}
            className={activeSlide === index ? 'active' : ''}
            onClick={() => setActiveSlide(index)}
            aria-label={`Go to offer ${index + 1}`}
          />
        ))}
      </div>

      <div className="sale-ticker">
        <div className="sale-ticker-track">
          {Array.from({ length: 2 }).map((_, index) => (
            <span key={index}>
              🔥 BIG INDIAN SALE
              <b> • </b> MEGA FASHION DEALS
              <b> • </b> UP TO 50% OFF
              <b> • </b> SHOP UNDER ₹299
              <b> • </b> FESTIVE COLLECTION
              <b> • </b> EXCLUSIVE OFFERS
              <b> • </b>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
};


/* ==============================
   HOME PAGE
================================ */

const Home = () => {
  const [products, setProducts] = useState([]);
  const [recentlyViewed, setRecentlyViewed] = useState([]);

  const [selectedGender, setSelectedGender] = useState('All');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortOrder, setSortOrder] = useState('default');

  const { setCart, wishlist, setWishlist } = useOutletContext();
  const navigate = useNavigate();

  // Load recently viewed products
  useEffect(() => {
    try {
      const savedProducts = JSON.parse(
        localStorage.getItem('recentlyViewedProducts') || '[]'
      );

      setRecentlyViewed(
        Array.isArray(savedProducts) ? savedProducts : []
      );
    } catch (err) {
      console.error('Recently viewed loading error:', err);
      setRecentlyViewed([]);
    }
  }, []);

  // Fetch products from MongoDB
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await fetch(
          `${API_BASE_URL}/api/fakestores`
        );

        if (!response.ok) {
          throw new Error('Failed to fetch products');
        }

        const data = await response.json();
        setProducts(data.data || []);
      } catch (err) {
        console.error('Product fetching error:', err);
        setError('Unable to load products. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  // Recently viewed products
  const recentProducts = recentlyViewed
    .map(recentItem =>
      products.find(
        product =>
          String(product._id || product.id) ===
          String(recentItem._id || recentItem.id)
      )
    )
    .filter(Boolean)
    .slice(0, 4);

  const clearRecentlyViewed = () => {
    localStorage.removeItem('recentlyViewedProducts');
    setRecentlyViewed([]);
  };

  // Filter products
  const filtered = products.filter(product => {
    const genderMatch =
      selectedGender === 'All' ||
      product.gender?.toLowerCase() === selectedGender.toLowerCase();

    const categoryMatch =
      selectedCategory === 'All' ||
      product.category === selectedCategory;

    const searchMatch =
      product.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.category?.toLowerCase().includes(searchTerm.toLowerCase());

    return genderMatch && categoryMatch && searchMatch;
  });

  // Sort products
  const sortedProducts = [...filtered].sort((a, b) => {
    switch (sortOrder) {
      case 'price-low':
        return Number(a.price) - Number(b.price);
      case 'price-high':
        return Number(b.price) - Number(a.price);
      case 'name-asc':
        return a.title.localeCompare(b.title);
      case 'name-desc':
        return b.title.localeCompare(a.title);
      default:
        return 0;
    }
  });

  // Dynamic categories
  const categories = [
    'All',
    ...new Set(
      products
        .filter(product =>
          selectedGender === 'All' ||
          product.gender?.toLowerCase() === selectedGender.toLowerCase()
        )
        .map(product => product.category)
        .filter(Boolean)
    )
  ];

  const handleGenderChange = gender => {
    setSelectedGender(gender);
    setSelectedCategory('All');
  };

  // Handle visual shop category selection
  const handleShopCategoryClick = category => {
    setSelectedGender('All');
    setSelectedCategory('All');
    setSearchTerm('');

    if (category === 'Men' || category === 'Women') {
      setSelectedGender(category);
    } else {
      setSearchTerm(category);
    }

    setTimeout(() => {
      document.querySelector('.category-heading')
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  };

  // Toggle wishlist
  const toggleWishlist = product => {
    const productId = String(product._id || product.id);

    const alreadyAdded = wishlist.some(
      item => String(item._id || item.id) === productId
    );

    if (alreadyAdded) {
      setWishlist(prev =>
        prev.filter(
          item => String(item._id || item.id) !== productId
        )
      );
    } else {
      setWishlist(prev => [...prev, product]);
    }
  };

  // Add to cart
  const handleAddToCart = product => {
    setCart(prev => {
      const productId = String(product._id || product.id);

      const existingProduct = prev.find(
        item => String(item._id || item.id) === productId
      );

      if (existingProduct) {
        return prev.map(item =>
          String(item._id || item.id) === productId
            ? { ...item, quantity: (item.quantity || 1) + 1 }
            : item
        );
      }

      return [...prev, { ...product, quantity: 1 }];
    });

    alert(`${product.title} added to cart!`);
  };

   // Show deals only when no filters or search are active
  const showDeals =
    selectedGender === 'All' &&
    selectedCategory === 'All' &&
    searchTerm.trim() === '';

  
  
  // Calculate genuine discounts
  const getDiscount = product => {
    const price = Number(product.price);
    const originalPrice = Number(product.originalPrice);

    return originalPrice > price && originalPrice > 0
      ? Math.round(((originalPrice - price) / originalPrice) * 100)
      : Number(product.discountPercentage) || 0;
  };

  const discountedProducts = products.filter(
    product => getDiscount(product) > 0
  );

  // Prepare eligible products for each section
  const trendingCandidates = discountedProducts
    .filter(product => getDiscount(product) >= 30)
    .sort((a, b) => getDiscount(b) - getDiscount(a));

  const under299Candidates = products
    .filter(product => Number(product.price) <= 299)
    .sort((a, b) => Number(a.price) - Number(b.price));

  const under499Candidates = products
    .filter(product =>
      Number(product.price) > 299 &&
      Number(product.price) <= 499
    )
    .sort((a, b) => Number(a.price) - Number(b.price));

  const upTo40Candidates = discountedProducts
    .filter(product => {
      const discount = getDiscount(product);
      return discount > 0 && discount <= 40;
    })
    .sort((a, b) => getDiscount(b) - getDiscount(a));

  const featuredCandidates = products.filter(
    product => product.isFeatured === true
  );

  // Assign products without duplication
  const usedDealProductIds = new Set();

  const getProductId = product =>
    String(product._id || product.id);

  const reserveProducts = (candidates, count = 8) => {
    const selected = [];

    for (const product of candidates) {
      const id = getProductId(product);

      if (!id || id === 'undefined' || usedDealProductIds.has(id)) {
        continue;
      }

      selected.push(product);
      usedDealProductIds.add(id);

      if (selected.length === count) break;
    }

    return selected;
  };

  const fillRemainingProducts = (candidates, selected) => {
    const result = [...selected];

    for (const product of candidates) {
      const id = getProductId(product);

      if (!id || id === 'undefined' || usedDealProductIds.has(id)) {
        continue;
      }

      result.push(product);
      usedDealProductIds.add(id);
    }

    return result;
  };

  // First reserve 8 unique products for every section
  const trendingReserved = reserveProducts(trendingCandidates);
  const under299Reserved = reserveProducts(under299Candidates);
  const under499Reserved = reserveProducts(under499Candidates);
  const upTo40Reserved = reserveProducts(upTo40Candidates);
  const featuredReserved = reserveProducts(featuredCandidates);

  // Then distribute remaining eligible products
  const trendingDeals = fillRemainingProducts(
    trendingCandidates,
    trendingReserved
  );

  const under299 = fillRemainingProducts(
    under299Candidates,
    under299Reserved
  );

  const under499 = fillRemainingProducts(
    under499Candidates,
    under499Reserved
  );

  const upTo40Off = fillRemainingProducts(
    upTo40Candidates,
    upTo40Reserved
  );

  const featuredProducts = fillRemainingProducts(
    featuredCandidates,
    featuredReserved
  );

  // Show animated skeleton while products load
  if (loading) {
    return <HomeSkeleton />;
  }

  if (error) {
    return (
      <div className="home-container">
        <h3>{error}</h3>
        <button onClick={() => window.location.reload()}>
          Reload Products
        </button>
      </div>
    );
  }

  return (
    <div className="home-container">

      <div className="home-heading">
        <div>
          <span className="home-eyebrow">DISCOVER YOUR STYLE</span>
          <h2>Welcome to Fashion Store</h2>
          <p>Explore products, discover deals and shop your favourites.</p>
        </div>
      </div>

      <OfferCarousel />

      {/* Visual Shop by Category */}
      <section className="visual-category-section">
        <div className="visual-category-heading">
          <span>EXPLORE COLLECTIONS</span>
          <h2>Shop by Category</h2>
          <p>Find your perfect style from our collections.</p>
        </div>

        <div className="visual-category-grid">

          <div
            className="visual-category-card men-category"
            onClick={() => handleShopCategoryClick('Men')}
          >
            <img
              src="https://images.unsplash.com/photo-1617137968427-85924c800a22?w=700"
              alt="Men's fashion"
            />
            <div className="visual-category-overlay">
              <span>NEW COLLECTION</span>
              <h3>Men</h3>
              <button>Explore Now →</button>
            </div>
          </div>

          <div
            className="visual-category-card women-category"
            onClick={() => handleShopCategoryClick('Women')}
          >
            <img
              src="https://images.unsplash.com/photo-1483985988355-763728e1935b?w=700"
              alt="Women's fashion"
            />
            <div className="visual-category-overlay">
              <span>FASHION PICKS</span>
              <h3>Women</h3>
              <button>Explore Now →</button>
            </div>
          </div>

          <div
            className="visual-category-card kids-category"
            onClick={() => handleShopCategoryClick('Kids')}
          >
            <img
              src="https://images.unsplash.com/photo-1503919005314-30d93d07d823?w=700"
              alt="Kids fashion"
            />
            <div className="visual-category-overlay">
              <span>LITTLE STYLES</span>
              <h3>Kids</h3>
              <button>Explore Now →</button>
            </div>
          </div>

          <div
            className="visual-category-card beauty-category"
            onClick={() => handleShopCategoryClick('Beauty')}
          >
            <img
              src="https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=700"
              alt="Beauty products"
            />
            <div className="visual-category-overlay">
              <span>BEAUTY ESSENTIALS</span>
              <h3>Beauty</h3>
              <button>Explore Now →</button>
            </div>
          </div>

        </div>
      </section>

      {/* Shopping Benefits Strip */}
      <section className="shopping-benefits">

        <div className="benefit-item">
          <div className="benefit-icon">🚚</div>
          <div>
            <h4>Free Shipping</h4>
            <p>On eligible orders</p>
          </div>
        </div>

        <div className="benefit-item">
          <div className="benefit-icon">🔒</div>
          <div>
            <h4>Secure Checkout</h4>
            <p>Safe shopping experience</p>
          </div>
        </div>

        <div className="benefit-item">
          <div className="benefit-icon">↩️</div>
          <div>
            <h4>Easy Returns</h4>
            <p>Hassle-free return process</p>
          </div>
        </div>

        <div className="benefit-item">
          <div className="benefit-icon">🎧</div>
          <div>
            <h4>Customer Support</h4>
            <p>We're here to help</p>
          </div>
        </div>

      </section>

      {/* Search */}
      <div className="product-search">
        <input
          type="text"
          placeholder="Search products by name, category..."
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
        />

        {searchTerm && (
          <button onClick={() => setSearchTerm('')}>
            Clear
          </button>
        )}
      </div>

      {/* Gender filters */}
      <div className="filter-buttons">
        {['All', 'Men', 'Women', 'Unisex'].map(gender => (
          <button
            key={gender}
            className={selectedGender === gender ? 'active' : ''}
            onClick={() => handleGenderChange(gender)}
          >
            {gender === 'All'
              ? 'All Products'
              : gender === 'Men'
                ? 'Male Store'
                : gender === 'Women'
                  ? 'Female Store'
                  : 'Unisex'}
          </button>
        ))}
      </div>

      {/* Deal sections */}
      {showDeals && (
        <div className="home-deals-container">

          <ProductSlider
            title="🔥 Trending Deals"
            subtitle="Popular picks at exciting prices"
            products={trendingDeals}
            navigate={navigate}
            wishlist={wishlist}
            onAddToCart={handleAddToCart}
            onToggleWishlist={toggleWishlist}
          />

          <ProductSlider
            title="Under ₹299"
            subtitle="Great finds at budget-friendly prices"
            products={under299}
            navigate={navigate}
            wishlist={wishlist}
            onAddToCart={handleAddToCart}
            onToggleWishlist={toggleWishlist}
          />

          <ProductSlider
            title="Under ₹499"
            subtitle="More value, more choices"
            products={under499}
            navigate={navigate}
            wishlist={wishlist}
            onAddToCart={handleAddToCart}
            onToggleWishlist={toggleWishlist}
          />

          <ProductSlider
            title="Up to 40% OFF"
            subtitle="Save more on selected products"
            products={upTo40Off}
            navigate={navigate}
            wishlist={wishlist}
            onAddToCart={handleAddToCart}
            onToggleWishlist={toggleWishlist}
          />

          <ProductSlider
            title="⭐ Featured Products"
            subtitle="Handpicked products worth exploring"
            products={featuredProducts}
            navigate={navigate}
            wishlist={wishlist}
            onAddToCart={handleAddToCart}
            onToggleWishlist={toggleWishlist}
          />

        </div>
      )}

      {/* Category filters */}
      <div className="category-heading">
        <h3>Shop by Category</h3>
      </div>

      <div className="category-buttons">
        {categories.map(category => (
          <button
            key={category}
            className={selectedCategory === category ? 'active' : ''}
            onClick={() => setSelectedCategory(category)}
          >
            {category === 'All' ? 'All Categories' : category}
          </button>
        ))}
      </div>

      {/* Product toolbar */}
      <div className="product-toolbar">
        <p className="product-count">
          Showing {sortedProducts.length} products
        </p>

        <select
          value={sortOrder}
          onChange={e => setSortOrder(e.target.value)}
        >
          <option value="default">Sort By: Recommended</option>
          <option value="price-low">Price: Low to High</option>
          <option value="price-high">Price: High to Low</option>
          <option value="name-asc">Name: A to Z</option>
          <option value="name-desc">Name: Z to A</option>
        </select>
      </div>

      {/* Recently viewed */}
      {recentProducts.length > 0 && (
        <section className="recently-viewed-section">
          <div className="recently-viewed-heading">
            <div>
              <h2>Recently Viewed</h2>
              <p>Pick up where you left off.</p>
            </div>

            <button
              className="clear-recently-viewed"
              onClick={clearRecentlyViewed}
            >
              Clear History
            </button>
          </div>

          <div className="recently-viewed-grid">
            {recentProducts.map(product => (
              <div
                className="recently-viewed-card"
                key={product._id || product.id}
              >
                <div className="recently-viewed-image">
                  <img
                    src={product.image?.trim() || '/no-image.png'}
                    alt={product.title}
                    onError={e => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = '/no-image.png';
                    }}
                  />
                </div>

                <div className="recently-viewed-info">
                  <h4>{product.title}</h4>
                  <p>₹{product.price}</p>

                  <button
                    onClick={() =>
                      navigate(`/product/${product._id || product.id}`)
                    }
                  >
                    View Product
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Main product grid */}
      <div className="product-grid">
        {sortedProducts.length > 0 ? (
          sortedProducts.map(product => (
            <div
              key={product._id || product.id}
              className="product-card"
            >
              <div className="product-image-container">
                <img
                  src={product.image?.trim() || '/no-image.png'}
                  alt={product.title}
                  className="product-img"
                  loading="lazy"
                  onError={e => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = '/no-image.png';
                  }}
                />
              </div>

              <h4>{product.title}</h4>

              <p>
                <strong>₹{product.price}</strong>
              </p>

              <p>
                {product.description?.slice(0, 60)}
                {product.description?.length > 60 ? '...' : ''}
              </p>

              <div className="rating">
                ⭐ {product.rating?.rate ?? 'New'}
                {product.rating?.count
                  ? ` (${product.rating.count} reviews)`
                  : ''}
              </div>

              <button
                className="view-details-btn"
                onClick={() =>
                  navigate(`/product/${product._id || product.id}`)
                }
              >
                View Details
              </button>

              <button
                className="wishlist-toggle-btn"
                onClick={() => toggleWishlist(product)}
              >
                {wishlist.some(
                  item =>
                    String(item._id || item.id) ===
                    String(product._id || product.id)
                ) ? '❤️ Added' : '🤍 Wishlist'}
              </button>

              <button onClick={() => handleAddToCart(product)}>
                Add to Cart
              </button>
            </div>
          ))
        ) : (
          <h3 className="no-products">
            No products available in this category.
          </h3>
        )}
      </div>

    </div>
  );
};

export default Home;
