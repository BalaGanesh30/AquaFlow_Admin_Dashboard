import { FormGrid, Panel, StatusBadge } from "../components/ui";

function InventoryView({
  filters,
  filteredInventory,
  form,
  restockInventory,
  setFilters,
  setFormValue,
  submitting,
  onSubmit,
}) {
  return (
    <section className="section-grid">
      <Panel title="Inventory Tracker" subtitle="Monitor stock levels and act on alerts fast.">
        <div className="filters-grid">
          <input
            className="input"
            placeholder="Search stock or supplier"
            value={filters.inventorySearch}
            onChange={(event) =>
              setFilters((current) => ({ ...current, inventorySearch: event.target.value }))
            }
          />
          <label className="toggle-row">
            <input
              type="checkbox"
              checked={filters.inventoryAlertOnly}
              onChange={(event) =>
                setFilters((current) => ({
                  ...current,
                  inventoryAlertOnly: event.target.checked,
                }))
              }
            />
            <span>Show alerts only</span>
          </label>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Item</th>
                <th>Stock</th>
                <th>Reorder</th>
                <th>Supplier</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredInventory.map((item) => (
                <tr key={item._id}>
                  <td>
                    <strong>{item.name}</strong>
                    <span className="subtle-row">{item.itemCode}</span>
                  </td>
                  <td>
                    {item.currentStock} {item.unit}
                  </td>
                  <td>
                    {item.reorderLevel} {item.unit}
                  </td>
                  <td>{item.supplierName || "Internal"}</td>
                  <td>
                    <StatusBadge value={item.isLowStock ? "low_stock" : "healthy"} />
                  </td>
                  <td>
                    <button
                      type="button"
                      className="primary-button inline"
                      onClick={() => restockInventory(item._id)}
                    >
                      Restock
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>

      <Panel title="Add Inventory Item" subtitle="Register new stock categories and limits.">
        <FormGrid onSubmit={onSubmit}>
          <input
            className="input"
            placeholder="Item name"
            value={form.name}
            onChange={(event) => setFormValue("inventory", "name", event.target.value)}
            required
          />
          <select
            className="input"
            value={form.category}
            onChange={(event) => setFormValue("inventory", "category", event.target.value)}
          >
            <option value="water_can">Water can</option>
            <option value="seal">Seal</option>
            <option value="cap">Cap</option>
            <option value="cleaning">Cleaning</option>
            <option value="other">Other</option>
          </select>
          <input
            className="input"
            placeholder="Unit"
            value={form.unit}
            onChange={(event) => setFormValue("inventory", "unit", event.target.value)}
          />
          <input
            className="input"
            type="number"
            placeholder="Current stock"
            value={form.currentStock}
            onChange={(event) => setFormValue("inventory", "currentStock", event.target.value)}
            required
          />
          <input
            className="input"
            type="number"
            placeholder="Reorder level"
            value={form.reorderLevel}
            onChange={(event) => setFormValue("inventory", "reorderLevel", event.target.value)}
            required
          />
          <input
            className="input"
            type="number"
            placeholder="Max capacity"
            value={form.maxCapacity}
            onChange={(event) => setFormValue("inventory", "maxCapacity", event.target.value)}
          />
          <input
            className="input"
            placeholder="Supplier"
            value={form.supplierName}
            onChange={(event) => setFormValue("inventory", "supplierName", event.target.value)}
          />
          <textarea
            className="input textarea"
            placeholder="Notes"
            value={form.notes}
            onChange={(event) => setFormValue("inventory", "notes", event.target.value)}
          />
          <button className="primary-button" disabled={Boolean(submitting)}>
            {submitting === "Inventory item created" ? "Saving..." : "Add item"}
          </button>
        </FormGrid>
      </Panel>
    </section>
  );
}

export default InventoryView;
