import { FormGrid, Panel, StatusBadge } from "../components/ui";
import { PAYMENT_METHOD_OPTIONS } from "../constants";
import { formatCurrency, formatDate } from "../utils";

function PaymentsView({
  customers,
  filteredPayments,
  filters,
  form,
  paymentOrderOptions,
  setFilters,
  setFormValue,
  submitting,
  onSubmit,
}) {
  return (
    <section className="section-grid">
      <Panel
        title="Payment Overview"
        subtitle="Review transaction history and record new collections."
      >
        <div className="filters-grid">
          <input
            className="input"
            placeholder="Search payment or customer"
            value={filters.paymentSearch}
            onChange={(event) =>
              setFilters((current) => ({ ...current, paymentSearch: event.target.value }))
            }
          />
          <select
            className="input"
            value={filters.paymentMethod}
            onChange={(event) =>
              setFilters((current) => ({ ...current, paymentMethod: event.target.value }))
            }
          >
            <option value="all">All methods</option>
            {PAYMENT_METHOD_OPTIONS.map((method) => (
              <option key={method} value={method}>
                {method}
              </option>
            ))}
          </select>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Payment</th>
                <th>Customer</th>
                <th>Order</th>
                <th>Method</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {filteredPayments.map((payment) => (
                <tr key={payment._id}>
                  <td>{payment.paymentCode}</td>
                  <td>{payment.customer?.name}</td>
                  <td>{payment.order?.orderCode || "Advance"}</td>
                  <td>{payment.method}</td>
                  <td>{formatCurrency(payment.amount)}</td>
                  <td>
                    <StatusBadge value={payment.status} />
                  </td>
                  <td>{formatDate(payment.paidAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>

      <Panel title="Record Payment" subtitle="Link collections to a customer or a specific order.">
        <FormGrid onSubmit={onSubmit}>
          <select
            className="input"
            value={form.customerId}
            onChange={(event) => {
              setFormValue("payment", "customerId", event.target.value);
              setFormValue("payment", "orderId", "");
            }}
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
            value={form.orderId}
            onChange={(event) => setFormValue("payment", "orderId", event.target.value)}
          >
            <option value="">No order link</option>
            {paymentOrderOptions.map((order) => (
              <option key={order._id} value={order._id}>
                {order.orderCode} - {order.customer?.name}
              </option>
            ))}
          </select>
          <input
            className="input"
            type="number"
            min="1"
            placeholder="Amount"
            value={form.amount}
            onChange={(event) => setFormValue("payment", "amount", event.target.value)}
            required
          />
          <select
            className="input"
            value={form.method}
            onChange={(event) => setFormValue("payment", "method", event.target.value)}
          >
            {PAYMENT_METHOD_OPTIONS.map((method) => (
              <option key={method} value={method}>
                {method}
              </option>
            ))}
          </select>
          <input
            className="input"
            placeholder="Transaction ID"
            value={form.transactionId}
            onChange={(event) => setFormValue("payment", "transactionId", event.target.value)}
          />
          <input
            className="input"
            type="datetime-local"
            value={form.paidAt}
            onChange={(event) => setFormValue("payment", "paidAt", event.target.value)}
            required
          />
          <textarea
            className="input textarea"
            placeholder="Notes"
            value={form.notes}
            onChange={(event) => setFormValue("payment", "notes", event.target.value)}
          />
          <button className="primary-button" disabled={Boolean(submitting)}>
            {submitting === "Payment recorded" ? "Saving..." : "Record payment"}
          </button>
        </FormGrid>
      </Panel>
    </section>
  );
}

export default PaymentsView;
