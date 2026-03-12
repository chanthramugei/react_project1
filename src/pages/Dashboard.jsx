import { useState, useEffect, useMemo } from "react";
import StockForm from "../components/StockForm";
import StockTable from "../components/StockTable";
import Filters from "../components/Filters"; 

const STORAGE_KEY = "inventory_stocks";

const SEED_DATA = [
  { id: 1, name: "Laptop", category: "Electronics", quantity: 25, price: 55000, supplier: "TechWorld", dateAdded: "2026-01-15" },
  { id: 2, name: "Office Chair", category: "Furniture", quantity: 8, price: 7500, supplier: "FurniMart", dateAdded: "2026-01-20" },
  { id: 3, name: "Notebook A5", category: "Stationery", quantity: 200, price: 45, supplier: "PaperCo", dateAdded: "2026-02-01" },
  { id: 4, name: "T-Shirt (M)", category: "Clothing", quantity: 5, price: 499, supplier: "WearHouse", dateAdded: "2026-02-10" },
  { id: 5, name: "Rice (10kg)", category: "Food", quantity: 50, price: 620, supplier: "GrainSupply", dateAdded: "2026-02-18" },
  { id: 6, name: "Mouse Wireless", category: "Electronics", quantity: 3, price: 850, supplier: "TechWorld", dateAdded: "2026-03-01" },
];

function loadStocks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  return SEED_DATA;
}

function saveStocks(stocks) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(stocks));
}

function Dashboard() {
  const [stocks, setStocks] = useState([]);
  const [editingStock, setEditingStock] = useState(null);
  const [filters, setFilters] = useState({
    search: "",
    category: "",
    sortBy: "name",
    sortOrder: "asc",
  });
  const [showForm, setShowForm] = useState(false);

  // GET /stocks — simulated with useEffect + localStorage
  useEffect(() => {
    const data = loadStocks();
    setStocks(data);
  }, []);

  // Persist on change
  useEffect(() => {
    if (stocks.length > 0) saveStocks(stocks);
  }, [stocks]);

  // Derived categories for filter dropdown
  const categories = useMemo(
    () => [...new Set(stocks.map((s) => s.category))].sort(),
    [stocks]
  );

  // Filtering & sorting
  const filteredStocks = useMemo(() => {
    let result = [...stocks];

    // Search
    if (filters.search) {
      const q = filters.search.toLowerCase();
      result = result.filter(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          (s.supplier && s.supplier.toLowerCase().includes(q))
      );
    }

    // Category filter
    if (filters.category) {
      result = result.filter((s) => s.category === filters.category);
    }

    // Sort
    result.sort((a, b) => {
      let va = a[filters.sortBy];
      let vb = b[filters.sortBy];
      if (filters.sortBy === "date") {
        va = a.dateAdded;
        vb = b.dateAdded;
      }
      if (typeof va === "string") va = va.toLowerCase();
      if (typeof vb === "string") vb = vb.toLowerCase();
      if (va < vb) return filters.sortOrder === "asc" ? -1 : 1;
      if (va > vb) return filters.sortOrder === "asc" ? 1 : -1;
      return 0;
    });

    return result;
  }, [stocks, filters]);

  // POST /stock — Add
  const handleAdd = (formData) => {
    const newStock = {
      ...formData,
      id: Date.now(),
      dateAdded: new Date().toISOString().slice(0, 10),
    };
    setStocks((prev) => [...prev, newStock]);
    setShowForm(false);
  };

  // PUT /stock/:id — Update
  const handleUpdate = (formData) => {
    setStocks((prev) =>
      prev.map((s) => (s.id === editingStock.id ? { ...s, ...formData } : s))
    );
    setEditingStock(null);
    setShowForm(false);
  };

  // DELETE /stock/:id
  const handleDelete = (id) => {
    if (!window.confirm("Delete this stock record?")) return;
    setStocks((prev) => {
      const next = prev.filter((s) => s.id !== id);
      saveStocks(next);
      return next;
    });
  };

  const handleEdit = (stock) => {
    setEditingStock(stock);
    setShowForm(true);
  };

  const handleCancelEdit = () => {
    setEditingStock(null);
    setShowForm(false);
  };

  // Summary stats
  const totalItems = stocks.length;
  const totalQuantity = stocks.reduce((sum, s) => sum + s.quantity, 0);
  const totalValue = stocks.reduce((sum, s) => sum + s.quantity * s.price, 0);
  const lowStockCount = stocks.filter((s) => s.quantity <= 10).length;

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h2>📦 Stock Dashboard</h2>
        <button
          className="btn btn-primary"
          onClick={() => {
            setEditingStock(null);
            setShowForm(!showForm);
          }}
        >
          {showForm ? "Close Form" : "+ Add Stock"}
        </button>
      </div>

      {/* Summary Cards */}
      <div className="summary-cards">
        <div className="card">
          <span className="card-label">Total Products</span>
          <span className="card-value">{totalItems}</span>
        </div>
        <div className="card">
          <span className="card-label">Total Quantity</span>
          <span className="card-value">{totalQuantity}</span>
        </div>
        <div className="card">
          <span className="card-label">Total Value</span>
          <span className="card-value">₹{totalValue.toLocaleString()}</span>
        </div>
        <div className="card card-warn">
          <span className="card-label">Low Stock Items</span>
          <span className="card-value">{lowStockCount}</span>
        </div>
      </div>

      {/* Stock Form */}
      {showForm && (
        <StockForm
          onSubmit={editingStock ? handleUpdate : handleAdd}
          editingStock={editingStock}
          onCancelEdit={handleCancelEdit}
        />
      )}

      {/* Filters */}
      <Filters
        filters={filters}
        onFilterChange={setFilters}
        categories={categories}
      />

      {/* Stock Table */}
      <StockTable
        stocks={filteredStocks}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />
    </div>
  );
}

export default Dashboard;
