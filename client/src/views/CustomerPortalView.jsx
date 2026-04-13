import { useEffect } from "react";
import TrackingStepper from "../components/TrackingStepper";
import { FormGrid, Panel, StatusBadge } from "../components/ui";
import { PAYMENT_METHOD_OPTIONS, TIME_SLOT_OPTIONS } from "../constants";
import { formatCurrency, formatDate } from "../utils";

function CustomerPortalView({
  customers,
  selectedCustomerId,
  setSelectedCustomerId,
  portalData,
  form,
  setFormValue,
  submitting,
  onSubmit,
  onRefresh,
}) {
  const customer = portalData?.customer;
  const orders = portalData?.orders || [];
  const activeOrder = orders.find((order) => order.status !== "delivered" && order.status !== "cancelled") || orders[0];

  useEffect(() => {
    if (customer?.address && !form.deliveryAddress) {
      setFormValue("customerOrder", "deliveryAddress", customer.address);
    }
  }, [customer?.address, form.deliveryAddress, setFormValue]);

  return (
    <section className="dashboard-stack">
      <header className="role-header">
        <div>
          <p className="eyebrow">Customer Portal</p>
          <h2>Place new orders, review order history, and follow live delivery progress.</h2>
        </div>
        <div className="role-controls">
          <select
            className="input"
            value={selectedCustomerId}
            onChange={(event) => setSelectedCustomerId(event.target.value)}
          >
            <option value="">Select customer account</option>
            {customers.map((item) => (
              <option key={item._id} value={item._id}>
                {item.name}
              </option>
            ))}
          </select>
          <button type="button" className="secondary-button" onClick={onRefresh} disabled={!selectedCustomerId}>
            Refresh history
          </button>
        </div>
      </header>

      {customer && (
        <div className="metrics-grid">
          <article className="metric-card">
            <span>Current dues</span>
            <strong>{formatCurrency(customer.dueBalance)}</strong>
            <small>{customer.area}</small>
          </article>
          <article className="metric-card">
            <span>Total ordered</span>
            <strong>{customer.totalCansOrdered}</strong>
            <small>Cans delivered so far</small>
          </article>
          <article className="metric-card">
            <span>Lifetime value</span>
            <strong>{formatCurrency(customer.lifetimeValue)}</strong>
            <small>Completed billed volume</small>
          </article>
          <article className="metric-card">
            <span>Plan</span>
            <strong>{customer.canPlan}</strong>
            <small>{customer.address}</small>
          </article>
        </div>
      )}

      <div className="customer-layout">
        <Panel title="Order Form" subtitle="Simple customer ordering with slot and payment preference.">
          {!selectedCustomerId ? (
            <p className="muted-copy">Select a customer account to place an order.</p>
          ) : (
            <FormGrid onSubmit={onSubmit}>
              <select
                className="input"
                value={form.canSize}
                onChange={(event) => setFormValue("customerOrder", "canSize", event.target.value)}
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
                onChange={(event) => setFormValue("customerOrder", "quantity", event.target.value)}
                placeholder="Quantity"
                required
              />
              <input
                className="input"
                type="date"
                value={form.deliveryDate}
                onChange={(event) => setFormValue("customerOrder", "deliveryDate", event.target.value)}
                required
              />
              <select
                className="input"
                value={form.timeSlot}
                onChange={(event) => setFormValue("customerOrder", "timeSlot", event.target.value)}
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
                onChange={(event) =>
                  setFormValue("customerOrder", "deliveryAddress", event.target.value)
                }
                placeholder="Delivery address"
                required
              />
              <select
                className="input"
                value={form.paymentMethod}
                onChange={(event) =>
                  setFormValue("customerOrder", "paymentMethod", event.target.value)
                }
              >
                {PAYMENT_METHOD_OPTIONS.map((method) => (
                  <option key={method} value={method}>
                    {method}
                  </option>
                ))}
              </select>
              <textarea
                className="input textarea"
                value={form.notes}
                onChange={(event) => setFormValue("customerOrder", "notes", event.target.value)}
                placeholder="Delivery note"
              />
              <button className="primary-button" disabled={Boolean(submitting)}>
                {submitting === "Customer order placed" ? "Placing..." : "Place order"}
              </button>
            </FormGrid>
          )}
        </Panel>

        <Panel title="Live Order Tracking" subtitle="Step-by-step status for the latest active order.">
          {!activeOrder ? (
            <p className="muted-copy">No orders yet for this customer.</p>
          ) : (
            <div className="tracking-card">
              <div className="mini-card-head">
                <div>
                  <strong>{activeOrder.orderCode}</strong>
                  <p>
                    {activeOrder.quantity} cans | {activeOrder.canSize} | {activeOrder.timeSlot}
                  </p>
                </div>
                <StatusBadge value={activeOrder.status} />
              </div>
              <p>{activeOrder.deliveryAddress}</p>
              <small>
                Payment: {activeOrder.paymentMethod} | {formatCurrency(activeOrder.totalAmount)}
              </small>
              <TrackingStepper order={activeOrder} />
            </div>
          )}
        </Panel>
      </div>

      <div className="customer-layout">
        <Panel title="Order History" subtitle="Past and upcoming orders for this account.">
          <div className="mini-list">
            {orders.map((order) => (
              <div key={order._id} className="mini-card">
                <div className="mini-card-head">
                  <strong>{order.orderCode}</strong>
                  <StatusBadge value={order.status} />
                </div>
                <p>
                  {order.quantity} cans | {order.canSize} | {formatCurrency(order.totalAmount)}
                </p>
                <small>{formatDate(order.scheduledFor)}</small>
              </div>
            ))}
          </div>
        </Panel>

        <Panel title="WhatsApp/SMS Updates" subtitle="Notification trail sent to the customer.">
          <div className="mini-list">
            {(portalData?.notifications || []).map((notification) => (
              <div key={notification._id} className="mini-card">
                <div className="mini-card-head">
                  <StatusBadge value={notification.channel} />
                  <small>{formatDate(notification.createdAt)}</small>
                </div>
                <p>{notification.message}</p>
                <small>{notification.template}</small>
              </div>
            ))}
          </div>
        </Panel>
      </div>
    </section>
  );
}

export default CustomerPortalView;
