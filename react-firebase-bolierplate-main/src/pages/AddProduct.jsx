import { useState } from "react";
import { auth } from "../firebase";
import "./AddProduct.css";
import API_BASE_URL from '../api';

const AddProduct = () => {
  const [product, setProduct] = useState({
    title: "",
    price: "",
    description: "",
    imageUrl: "",
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setProduct((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);

      const user = auth.currentUser;

      if (!user) {
        alert("Please login first.");
        return;
      }

      const token = await user.getIdToken();

      const response = await fetch(
        `${API_BASE_URL}/api/fakestores`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            id: Date.now(),
            title: product.title,
            price: Number(product.price),
            description: product.description,
            image: product.imageUrl,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || result.message || "Product could not be added.");
      }

      alert("Product added successfully!");

      setProduct({
        title: "",
        price: "",
        description: "",
        imageUrl: "",
      });
    } catch (error) {
      console.error("Add product error:", error);
      alert(error.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="add-product-page">
      <div className="add-product-container">
        <div className="add-product-header">
          <div>
            <span className="admin-label">ADMIN PANEL</span>
            <h2>Add New Product</h2>
            <p>Enter product details to add a new item to your store.</p>
          </div>
          <div className="product-icon">＋</div>
        </div>

        <form onSubmit={handleSubmit} className="add-product-form">
          <div className="form-field">
            <label>Product Title</label>
            <input
              type="text"
              name="title"
              placeholder="Enter product name"
              value={product.title}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-field">
            <label>Product Price (₹)</label>
            <input
              type="number"
              name="price"
              placeholder="Enter product price"
              min="0"
              value={product.price}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-field">
            <label>Product Description</label>
            <textarea
              name="description"
              placeholder="Write a brief product description..."
              value={product.description}
              onChange={handleChange}
              rows="5"
              required
            />
          </div>

          <div className="form-field">
            <label>Product Image URL</label>
            <input
              type="url"
              name="imageUrl"
              placeholder="https://example.com/product-image.jpg"
              value={product.imageUrl}
              onChange={handleChange}
            />
          </div>

          <button
            type="submit"
            className="add-product-btn"
            disabled={loading}
          >
            {loading ? "Adding Product..." : "Add Product"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AddProduct;