import { MetricCard, Panel, StatusBadge } from "../components/ui";
import { formatCurrency } from "../utils";

function DashboardView({ dashboard, orders }) {
  const metrics = dashboard?.metrics || {};
  const trendMax = Math.max(...(dashboard?.revenueTrend || []).map((item) => item.total), 1);

  return (
    <section className="dashboard-stack">
      <div className="metrics-grid metrics-grid-wide">
        <MetricCard label="Orders live" value={metrics.totalOrders} hint="Open and completed orders" />
        <MetricCard
          label="Cans delivered today"
          value={metrics.cansDeliveredToday}
          hint="Delivered against active routes"
        />
        <MetricCard label="Stock on hand" value={metrics.stockOnHand} hint="Across all inventory items" />
        <MetricCard
          label="Total revenue"
          value={formatCurrency(metrics.totalRevenue)}
          hint={`Today ${formatCurrency(metrics.revenueToday)}`}
        />
        <MetricCard label="Deliveries today" value={metrics.deliveriesToday} hint="Driver completion logs" />
        <MetricCard label="Outstanding dues" value={formatCurrency(metrics.outstandingDues)} hint={`${metrics.lowStockCount} active stock alerts`} />
      </div>

      <div className="dashboard-panels">
        <Panel title="Revenue Pulse" subtitle="Last 7 days collection trend">
          <div className="trend-bars">
            {(dashboard?.revenueTrend || []).map((item) => (
              <div key={item.label} className="trend-bar">
                <div className="trend-track">
                  <span style={{ height: `${Math.max((item.total / trendMax) * 100, 8)}%` }} />
                </div>
                <strong>{formatCurrency(item.total)}</strong>
                <small>{item.label}</small>
              </div>
            ))}
          </div>
        </Panel>

        <Panel title="Order Snapshot" subtitle="Status mix">
          <div className="chip-grid">
            {Object.entries(dashboard?.orderStatus || {}).map(([key, value]) => (
              <div key={key} className="chip-card">
                <StatusBadge value={key} />
                <strong>{value}</strong>
              </div>
            ))}
          </div>
        </Panel>
      </div>

      <div className="dashboard-panels">
        <Panel title="Routes in Motion" subtitle="Driver route progress">
          <div className="mini-list">
            {(dashboard?.routeProgress || []).map((route) => (
              <div key={route._id} className="mini-card">
                <div className="mini-card-head">
                  <strong>{route.routeCode}</strong>
                  <StatusBadge value={route.status} />
                </div>
                <p>{route.driverName} | {route.zone}</p>
                <div className="progress-bar">
                  <span style={{ width: `${route.progress}%` }} />
                </div>
                <small>
                  {route.completedStops}/{route.totalStops} stops completed
                </small>
              </div>
            ))}
          </div>
        </Panel>

        <Panel title="Restock Alerts" subtitle="Items at or below reorder level">
          <div className="mini-list">
            {(dashboard?.lowStockItems || []).map((item) => (
              <div key={item._id} className="mini-card alert">
                <strong>{item.name}</strong>
                <p>
                  {item.currentStock} {item.unit} left
                </p>
                <small>
                  Reorder at {item.reorderLevel} {item.unit}
                </small>
              </div>
            ))}
          </div>
        </Panel>
      </div>

      <div className="dashboard-panels">
        <Panel title="Customer Dues" subtitle="Top accounts awaiting collection">
          <div className="mini-list">
            {(dashboard?.topDueCustomers || []).map((customer) => (
              <div key={customer._id} className="mini-card">
                <strong>{customer.name}</strong>
                <p>{customer.area}</p>
                <small>{formatCurrency(customer.dueBalance)} due</small>
              </div>
            ))}
          </div>
        </Panel>

        <Panel title="Recent Orders" subtitle="Latest order activity">
          <div className="mini-list">
            {orders.slice(0, 6).map((order) => (
              <div key={order._id} className="mini-card">
                <div className="mini-card-head">
                  <strong>{order.orderCode}</strong>
                  <StatusBadge value={order.status} />
                </div>
                <p>{order.customer?.name}</p>
                <small>
                  {order.quantity} cans | {formatCurrency(order.totalAmount)}
                </small>
              </div>
            ))}
          </div>
        </Panel>
      </div>

      <Panel title="Notification Stream" subtitle="Latest WhatsApp and SMS activity">
        <div className="mini-list">
          {(dashboard?.recentNotifications || []).map((notification) => (
            <div key={notification._id} className="mini-card">
              <div className="mini-card-head">
                <strong>{notification.customer?.name || notification.recipient}</strong>
                <StatusBadge value={notification.channel} />
              </div>
              <p>{notification.message}</p>
              <small>{notification.template}</small>
            </div>
          ))}
        </div>
      </Panel>
    </section>
  );
}

export default DashboardView;
