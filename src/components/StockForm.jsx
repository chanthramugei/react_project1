import { useState, useEffect } from "react";

const emptyForm = {
  name: "",
  category: "",
  quantity: "",
  price: "",
  supplier: "",
};

function StockForm({ onSubmit, editingStock, onCancelEdit }) {
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    if (editingStock) {
      setForm({
        name: editingStock.name,
        category: editingStock.category,
        quantity: String(editingStock.quantity),
        price: String(editingStock.price),
        supplier: editingStock.supplier,
      });
    } else {
      setForm(emptyForm);
    }
  }, [editingStock]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name || !form.category || !form.quantity || !form.price) return;
    onSubmit({
      ...form,
      quantity: Number(form.quantity),
      price: Number(form.price),
    });
    setForm(emptyForm);
  };

  return (
    <form className="stock-form" onSubmit={handleSubmit}>
      <h3>{editingStock ? "Edit Stock" : "Add New Stock"}</h3>
      <div className="form-grid">
        <div className="form-group">
          <label htmlFor="name">Product Name</label>
          <input
            id="name"
            name="name"
            placeholder="Product name"
            value={form.name}
            onChange={handleChange}
            required
          />
        </div>
        <div className="form-group">
          <label htmlFor="category">Category</label>
          <select
            id="category"
            name="category"
            value={form.category}
            onChange={handleChange}
            required
          >
            <option value="">Select category</option>
            <option value="Electronics">Electronics</option>
            <option value="Clothing">Clothing</option>
            <option value="Food">Food</option>
            <option value="Furniture">Furniture</option>
            <option value="Stationery">Stationery</option>
            <option value="Other">Other</option>
          </select>
        </div>
        <div className="form-group">
          <label htmlFor="quantity">Quantity</label>
          <input
            id="quantity"
            name="quantity"
            type="number"
            min="0"
            placeholder="Quantity"
            value={form.quantity}
            onChange={handleChange}
            required
          />
        </div>
        <div className="form-group">
          <label htmlFor="price">Price (₹)</label>
          <input
            id="price"
            name="price"
            type="number"
            min="0"
            step="0.01"
            placeholder="Price"
            value={form.price}
            onChange={handleChange}
            required
          />
        </div>
        <div className="form-group">
          <label htmlFor="supplier">Supplier</label>
          <input
            id="supplier"
            name="supplier"
            placeholder="Supplier name"
            value={form.supplier}
            onChange={handleChange}
          />
        </div>
      </div>
      <div className="form-actions">
        <button type="submit" className="btn btn-primary">
          {editingStock ? "Update Stock" : "Add Stock"}
        </button>
        {editingStock && (
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onCancelEdit}
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

export default StockForm;
