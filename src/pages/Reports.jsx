import { useState, useEffect, useMemo } from "react";

const STORAGE_KEY = "inventory_stocks";

function loadStocks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  return [];
}

function Reports() {
  const [stocks, setStocks] = useState([]);

  useEffect(() => {
    setStocks(loadStocks());
  }, []);

  // Category-wise summary
  const categoryReport = useMemo(() => {
    const map = {};
    stocks.forEach((s) => {
      if (!map[s.category]) {
        map[s.category] = { count: 0, totalQty: 0, totalValue: 0 };
      }
      map[s.category].count += 1;
      map[s.category].totalQty += s.quantity;
      map[s.category].totalValue += s.quantity * s.price;
    });
    return Object.entries(map)
      .map(([category, data]) => ({ category, ...data }))
      .sort((a, b) => b.totalValue - a.totalValue);
  }, [stocks]);

  // Low stock items
  const lowStockItems = useMemo(
    () => stocks.filter((s) => s.quantity <= 10),
    [stocks]
  );

  // Top 5 by value
  const topByValue = useMemo(
    () =>
      [...stocks]
        .sort((a, b) => b.quantity * b.price - a.quantity * a.price)
        .slice(0, 5),
    [stocks]
  );

  const totalValue = stocks.reduce((sum, s) => sum + s.quantity * s.price, 0);

  return (
    <div className="reports">
      <h2>📊 Stock Reports</h2>

      {/* Category Report */}
      <section className="report-section">
        <h3>Category-wise Summary</h3>
        {categoryReport.length === 0 ? (
          <p className="empty-msg">No data available.</p>
        ) : (
          <div className="table-wrapper">
            <table className="stock-table">
              <thead>
                <tr>
                  <th>Category</th>
                  <th>Products</th>
                  <th>Total Quantity</th>
                  <th>Total Value (₹)</th>
                  <th>% of Total Value</th>
                </tr>
              </thead>
              <tbody>
                {categoryReport.map((row) => (
                  <tr key={row.category}>
                    <td>
                      <span className="badge">{row.category}</span>
                    </td>
                    <td>{row.count}</td>
                    <td>{row.totalQty}</td>
                    <td>{row.totalValue.toLocaleString()}</td>
                    <td>
                      {totalValue > 0
                        ? ((row.totalValue / totalValue) * 100).toFixed(1)
                        : 0}
                      %
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Low Stock Alert */}
      <section className="report-section">
        <h3>⚠️ Low Stock Alert (≤ 10 units)</h3>
        {lowStockItems.length === 0 ? (
          <p className="empty-msg">All items are sufficiently stocked.</p>
        ) : (
          <div className="table-wrapper">
            <table className="stock-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Quantity</th>
                  <th>Supplier</th>
                </tr>
              </thead>
              <tbody>
                {lowStockItems.map((s) => (
                  <tr key={s.id} className="low-stock">
                    <td>{s.name}</td>
                    <td>{s.category}</td>
                    <td>{s.quantity}</td>
                    <td>{s.supplier || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Top 5 by Value */}
      <section className="report-section">
        <h3>🏆 Top 5 Items by Stock Value</h3>
        {topByValue.length === 0 ? (
          <p className="empty-msg">No data available.</p>
        ) : (
          <div className="table-wrapper">
            <table className="stock-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Product</th>
                  <th>Qty × Price</th>
                  <th>Total Value (₹)</th>
                </tr>
              </thead>
              <tbody>
                {topByValue.map((s, i) => (
                  <tr key={s.id}>
                    <td>{i + 1}</td>
                    <td>{s.name}</td>
                    <td>
                      {s.quantity} × ₹{s.price.toLocaleString()}
                    </td>
                    <td>{(s.quantity * s.price).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

export default Reports;
