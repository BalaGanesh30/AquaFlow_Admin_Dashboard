import { FormGrid, Panel, StatusBadge } from "../components/ui";
import { formatCurrency } from "../utils";

function CustomersView({
  filteredCustomers,
  filters,
  form,
  setFilters,
  setFormValue,
  submitting,
  updateCustomerStatus,
  onSubmit,
}) {
  return (
    <section className="section-grid">
      <Panel title="Customer Directory" subtitle="Track active accounts and due balances.">
        <div className="filters-grid">
          <input
            className="input"
            placeholder="Search customer, code, or phone"
            value={filters.customerSearch}
            onChange={(event) =>
              setFilters((current) => ({ ...current, customerSearch: event.target.value }))
            }
          />
          <label className="toggle-row">
            <input
              type="checkbox"
              checked={filters.customerDueOnly}
              onChange={(event) =>
                setFilters((current) => ({
                  ...current,
                  customerDueOnly: event.target.checked,
                }))
              }
            />
            <span>Only with dues</span>
          </label>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Customer</th>
                <th>Area</th>
                <th>Plan</th>
                <th>Dues</th>
                <th>Lifetime</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredCustomers.map((customer) => (
                <tr key={customer._id}>
                  <td>
                    <strong>{customer.name}</strong>
                    <span className="subtle-row">{customer.phone}</span>
                  </td>
                  <td>{customer.area}</td>
                  <td>{customer.canPlan}</td>
                  <td>{formatCurrency(customer.dueBalance)}</td>
                  <td>{formatCurrency(customer.lifetimeValue)}</td>
                  <td>
                    <StatusBadge value={customer.status} />
                  </td>
                  <td>
                    <select
                      className="input compact"
                      value={customer.status}
                      onChange={(event) => updateCustomerStatus(customer._id, event.target.value)}
                    >
                      <option value="active">active</option>
                      <option value="inactive">inactive</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>

      <Panel title="Create Customer" subtitle="Add a new account and delivery plan.">
        <FormGrid onSubmit={onSubmit}>
          <input
            className="input"
            placeholder="Customer name"
            value={form.name}
            onChange={(event) => setFormValue("customer", "name", event.target.value)}
            required
          />
          <input
            className="input"
            placeholder="Phone"
            value={form.phone}
            onChange={(event) => setFormValue("customer", "phone", event.target.value)}
            required
          />
          <input
            className="input"
            placeholder="Email"
            value={form.email}
            onChange={(event) => setFormValue("customer", "email", event.target.value)}
          />
          <input
            className="input"
            placeholder="Area"
            value={form.area}
            onChange={(event) => setFormValue("customer", "area", event.target.value)}
            required
          />
          <textarea
            className="input textarea"
            placeholder="Address"
            value={form.address}
            onChange={(event) => setFormValue("customer", "address", event.target.value)}
            required
          />
          <select
            className="input"
            value={form.canPlan}
            onChange={(event) => setFormValue("customer", "canPlan", event.target.value)}
          >
            <option value="daily">daily</option>
            <option value="alternate">alternate</option>
            <option value="weekly">weekly</option>
            <option value="custom">custom</option>
          </select>
          <textarea
            className="input textarea"
            placeholder="Notes"
            value={form.notes}
            onChange={(event) => setFormValue("customer", "notes", event.target.value)}
          />
          <button className="primary-button" disabled={Boolean(submitting)}>
            {submitting === "Customer created" ? "Saving..." : "Create customer"}
          </button>
        </FormGrid>
      </Panel>
    </section>
  );
}

export default CustomersView;
