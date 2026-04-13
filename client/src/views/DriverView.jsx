import { useMemo, useState } from "react";
import RouteMap from "../components/RouteMap";
import { Panel, StatusBadge } from "../components/ui";
import { PAYMENT_METHOD_OPTIONS } from "../constants";
import { formatCurrency, formatDate } from "../utils";

function DriverView({
  data,
  loading,
  selectedDriver,
  setSelectedDriver,
  onRefresh,
  onDeliver,
  submitting,
}) {
  const [deliveryForms, setDeliveryForms] = useState({});
  const routes = data?.routes || [];
  const deliveryLogs = data?.deliveryLogs || [];

  const totals = useMemo(() => {
    return deliveryLogs.reduce(
      (summary, log) => {
        summary.deliveries += 1;
        summary.cans += log.canCount || 0;
        summary.collection += log.collectedAmount || 0;
        return summary;
      },
      { deliveries: 0, cans: 0, collection: 0 }
    );
  }, [deliveryLogs]);

  function getFormValue(stopId) {
    return (
      deliveryForms[stopId] || {
        collectedAmount: "",
        paymentMethod: "cash",
        notes: "",
      }
    );
  }

  function updateForm(stopId, field, value) {
    setDeliveryForms((current) => ({
      ...current,
      [stopId]: {
        ...getFormValue(stopId),
        [field]: value,
      },
    }));
  }

  return (
    <section className="dashboard-stack">
      <header className="role-header">
        <div>
          <p className="eyebrow">Driver Workspace</p>
          <h2>Today's route, stop-by-stop delivery, and field collection logging.</h2>
        </div>
        <div className="role-controls">
          <select
            className="input"
            value={selectedDriver}
            onChange={(event) => setSelectedDriver(event.target.value)}
          >
            <option value="">Select driver</option>
            {(data?.drivers || []).map((driver) => (
              <option key={driver} value={driver}>
                {driver}
              </option>
            ))}
          </select>
          <button type="button" className="secondary-button" onClick={onRefresh} disabled={loading}>
            Refresh route
          </button>
        </div>
      </header>

      <div className="metrics-grid">
        <article className="metric-card">
          <span>Today's runs</span>
          <strong>{routes.length}</strong>
          <small>Routes assigned today</small>
        </article>
        <article className="metric-card">
          <span>Completed deliveries</span>
          <strong>{totals.deliveries}</strong>
          <small>Driver log entries</small>
        </article>
        <article className="metric-card">
          <span>Cans handed over</span>
          <strong>{totals.cans}</strong>
          <small>Across today's stops</small>
        </article>
        <article className="metric-card">
          <span>Collected cashflow</span>
          <strong>{formatCurrency(totals.collection)}</strong>
          <small>Delivery-side collections</small>
        </article>
      </div>

      <div className="driver-layout">
        <Panel title="Today's Route" subtitle="Addresses, can counts, and one-tap delivery actions.">
          {routes.length === 0 && <p className="muted-copy">No route is assigned for this driver today.</p>}
          <div className="route-list">
            {routes.map((route) => (
              <article key={route._id} className="route-card">
                <div className="route-card-header">
                  <div>
                    <h3>{route.routeCode}</h3>
                    <p>
                      {route.zone} | {route.vehicleNumber} | {formatDate(route.scheduledFor)}
                    </p>
                  </div>
                  <StatusBadge value={route.status} />
                </div>

                <RouteMap title={`${route.routeCode} route map`} stops={route.mapStops} />

                <div className="stop-list">
                  {route.stops.map((stop) => {
                    const form = getFormValue(stop._id);

                    return (
                      <div key={stop._id} className="stop-card driver-stop-card">
                        <div>
                          <strong>
                            {stop.sequence}. {stop.customer?.name}
                          </strong>
                          <p>{stop.customer?.address || stop.order?.deliveryAddress}</p>
                          <small>
                            {stop.order?.canSize || "20L"} | {stop.order?.quantity || stop.deliveredCans} cans |{" "}
                            {stop.order?.timeSlot || stop.eta || "Anytime"}
                          </small>
                        </div>
                        <div className="driver-stop-actions">
                          <StatusBadge value={stop.status} />
                          <input
                            className="input compact"
                            type="number"
                            min="0"
                            placeholder="Collect Rs."
                            value={form.collectedAmount}
                            onChange={(event) =>
                              updateForm(stop._id, "collectedAmount", event.target.value)
                            }
                          />
                          <select
                            className="input compact"
                            value={form.paymentMethod}
                            onChange={(event) =>
                              updateForm(stop._id, "paymentMethod", event.target.value)
                            }
                          >
                            {PAYMENT_METHOD_OPTIONS.map((method) => (
                              <option key={method} value={method}>
                                {method}
                              </option>
                            ))}
                          </select>
                          <input
                            className="input compact"
                            placeholder="Notes"
                            value={form.notes}
                            onChange={(event) => updateForm(stop._id, "notes", event.target.value)}
                          />
                          <button
                            type="button"
                            className="primary-button inline"
                            disabled={stop.status === "completed" || Boolean(submitting)}
                            onClick={() =>
                              onDeliver(route._id, stop, {
                                collectedAmount: Number(form.collectedAmount || 0),
                                paymentMethod: form.paymentMethod,
                                notes: form.notes,
                              })
                            }
                          >
                            {stop.status === "completed" ? "Delivered" : "Deliver"}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </article>
            ))}
          </div>
        </Panel>

        <Panel title="Delivery Log" subtitle="Proof of delivery and collection history.">
          <div className="mini-list">
            {deliveryLogs.map((log) => (
              <div key={log._id} className="mini-card">
                <div className="mini-card-head">
                  <strong>{log.customer?.name}</strong>
                  <small>{formatDate(log.deliveredAt)}</small>
                </div>
                <p>
                  {log.canCount} cans | {log.order?.orderCode || "Manual stop"}
                </p>
                <small>
                  Collected {formatCurrency(log.collectedAmount)} via {log.paymentMethod}
                </small>
              </div>
            ))}
          </div>
        </Panel>
      </div>
    </section>
  );
}

export default DriverView;
