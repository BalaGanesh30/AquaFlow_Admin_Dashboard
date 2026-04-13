import { FormGrid, Panel, StatusBadge } from "../components/ui";
import { ORDER_STATUS_OPTIONS, PAYMENT_METHOD_OPTIONS, TIME_SLOT_OPTIONS } from "../constants";
import { formatCurrency, formatDate } from "../utils";

function OrdersView({
  customers,
  filteredOrders,
  filters,
  form,
  routes,
  setFilters,
  setFormValue,
  submitting,
  updateOrderStatus,
  onSubmit,
}) {
  return (
    <section className="section-grid">
      <Panel title="Order Management" subtitle="Filter delivery flow and update status in place.">
        <div className="filters-grid">
          <input
            className="input"
            placeholder="Search order or customer"
            value={filters.orderSearch}
            onChange={(event) =>
              setFilters((current) => ({ ...current, orderSearch: event.target.value }))
            }
          />
          <select
            className="input"
            value={filters.orderStatus}
            onChange={(event) =>
              setFilters((current) => ({ ...current, orderStatus: event.target.value }))
            }
          >
            <option value="all">All statuses</option>
            {ORDER_STATUS_OPTIONS.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
          <select
            className="input"
            value={filters.orderPaymentStatus}
            onChange={(event) =>
              setFilters((current) => ({
                ...current,
                orderPaymentStatus: event.target.value,
              }))
            }
          >
            <option value="all">All payments</option>
            <option value="pending">Pending</option>
            <option value="partial">Partial</option>
            <option value="paid">Paid</option>
          </select>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Order</th>
                <th>Customer</th>
                <th>Delivery</th>
                <th>Qty</th>
                <th>Total</th>
                <th>Payment</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.map((order) => (
                <tr key={order._id}>
                  <td>
                    <strong>{order.orderCode}</strong>
                    <span className="subtle-row">{order.canSize}</span>
                  </td>
                  <td>
                    <strong>{order.customer?.name}</strong>
                    <span className="subtle-row">{order.customer?.area}</span>
                  </td>
                  <td>
                    <strong>{formatDate(order.scheduledFor)}</strong>
                    <span className="subtle-row">{order.timeSlot || "Slot not set"}</span>
                  </td>
                  <td>{order.quantity} cans</td>
                  <td>{formatCurrency(order.totalAmount)}</td>
                  <td>
                    <StatusBadge value={order.paymentStatus} />
                    <span className="subtle-row">{order.paymentMethod}</span>
                  </td>
                  <td>
                    <StatusBadge value={order.status} />
                  </td>
                  <td>
                    <select
                      className="input compact"
                      value={order.status}
                      onChange={(event) => updateOrderStatus(order._id, event.target.value)}
                      disabled={Boolean(submitting)}
                    >
                      {ORDER_STATUS_OPTIONS.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>

      <Panel title="Create Order" subtitle="Assign customer, route, slot, and payment preference.">
        <FormGrid onSubmit={onSubmit}>
          <select
            className="input"
            value={form.customerId}
            onChange={(event) => setFormValue("order", "customerId", event.target.value)}
            required
          >
            <option value="">Select customer</option>
            {customers.map((customer) => (
              <option key={customer._id} value={customer._id}>
                {customer.name}
              </option>
            ))}
          </select>
          <select
            className="input"
            value={form.canSize}
            onChange={(event) => setFormValue("order", "canSize", event.target.value)}
          >
            <option value="10L">10L</option>
            <option value="20L">20L</option>
            <option value="25L">25L</option>
          </select>
          <input
            className="input"
            type="number"
            min="1"
            value={form.quantity}
            onChange={(event) => setFormValue("order", "quantity", event.target.value)}
            placeholder="Quantity"
            required
          />
          <input
            className="input"
            type="number"
            min="1"
            value={form.pricePerCan}
            onChange={(event) => setFormValue("order", "pricePerCan", event.target.value)}
            placeholder="Price per can"
            required
          />
          <input
            className="input"
            type="datetime-local"
            value={form.scheduledFor}
            onChange={(event) => setFormValue("order", "scheduledFor", event.target.value)}
            required
          />
          <select
            className="input"
            value={form.timeSlot}
            onChange={(event) => setFormValue("order", "timeSlot", event.target.value)}
          >
            {TIME_SLOT_OPTIONS.map((slot) => (
              <option key={slot} value={slot}>
                {slot}
              </option>
            ))}
          </select>
          <input
            className="input"
            value={form.deliveryAddress}
            onChange={(event) => setFormValue("order", "deliveryAddress", event.target.value)}
            placeholder="Delivery address"
            required
          />
          <select
            className="input"
            value={form.paymentMethod}
            onChange={(event) => setFormValue("order", "paymentMethod", event.target.value)}
          >
            {PAYMENT_METHOD_OPTIONS.map((method) => (
              <option key={method} value={method}>
                {method}
              </option>
            ))}
          </select>
          <select
            className="input"
            value={form.routeId}
            onChange={(event) => setFormValue("order", "routeId", event.target.value)}
          >
            <option value="">No route yet</option>
            {routes.map((route) => (
              <option key={route._id} value={route._id}>
                {route.routeCode} - {route.driverName}
              </option>
            ))}
          </select>
          <select
            className="input"
            value={form.status}
            onChange={(event) => setFormValue("order", "status", event.target.value)}
          >
            {ORDER_STATUS_OPTIONS.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
          <textarea
            className="input textarea"
            value={form.notes}
            onChange={(event) => setFormValue("order", "notes", event.target.value)}
            placeholder="Delivery note"
          />
          <button className="primary-button" disabled={Boolean(submitting)}>
            {submitting === "Order created" ? "Saving..." : "Create order"}
          </button>
        </FormGrid>
      </Panel>
    </section>
  );
}

export default OrdersView;
