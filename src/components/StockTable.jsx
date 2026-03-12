function StockTable({ stocks, onEdit, onDelete }) {
  if (stocks.length === 0) {
    return <p className="empty-msg">No stock records found.</p>;
  }

  return (
    <div className="table-wrapper">
      <table className="stock-table">
        <thead>
          <tr>
            <th>#</th>
            <th>Product Name</th>
            <th>Category</th>
            <th>Quantity</th>
            <th>Price (₹)</th>
            <th>Supplier</th>
            <th>Date Added</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {stocks.map((stock, idx) => (
            <tr
              key={stock.id}
              className={stock.quantity <= 10 ? "low-stock" : ""}
            >
              <td>{idx + 1}</td>
              <td>{stock.name}</td>
              <td>
                <span className="badge">{stock.category}</span>
              </td>
              <td>
                {stock.quantity}
                {stock.quantity <= 10 && (
                  <span className="low-label"> ⚠ Low</span>
                )}
              </td>
              <td>{stock.price.toFixed(2)}</td>
              <td>{stock.supplier || "—"}</td>
              <td>{new Date(stock.dateAdded).toLocaleDateString()}</td>
              <td className="action-cell">
                <button
                  className="btn btn-sm btn-edit"
                  onClick={() => onEdit(stock)}
                >
                  ✏️ Edit
                </button>
                <button
                  className="btn btn-sm btn-delete"
                  onClick={() => onDelete(stock.id)}
                >
                  🗑️ Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default StockTable;
