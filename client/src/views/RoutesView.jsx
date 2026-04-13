import RouteMap from "../components/RouteMap";
import { FormGrid, Panel, StatusBadge } from "../components/ui";
import { ROUTE_STATUS_OPTIONS } from "../constants";

function RoutesView({
  filters,
  filteredRoutes,
  form,
  routeAssignableOrders,
  setFilters,
  setFormValue,
  submitting,
  updateRouteStatus,
  updateStop,
  onSubmit,
}) {
  return (
    <section className="section-grid">
      <Panel title="Route Management" subtitle="Track every driver run, stop progress, and map path.">
        <div className="filters-grid single">
          <select
            className="input"
            value={filters.routeStatus}
            onChange={(event) =>
              setFilters((current) => ({ ...current, routeStatus: event.target.value }))
            }
          >
            <option value="all">All routes</option>
            {ROUTE_STATUS_OPTIONS.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>

        <div className="route-list">
          {filteredRoutes.map((route) => (
            <article key={route._id} className="route-card">
              <div className="route-card-header">
                <div>
                  <h3>{route.routeCode}</h3>
                  <p>
                    {route.driverName} | {route.zone} | {route.vehicleNumber}
                  </p>
                </div>
                <div className="route-actions">
                  <StatusBadge value={route.status} />
                  <select
                    className="input compact"
                    value={route.status}
                    onChange={(event) => updateRouteStatus(route._id, event.target.value)}
                  >
                    {ROUTE_STATUS_OPTIONS.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="route-progress">
                <div className="progress-bar">
                  <span style={{ width: `${route.progress}%` }} />
                </div>
                <small>
                  {route.completedStops}/{route.totalStops} stops completed
                </small>
              </div>

              <RouteMap title={`${route.routeCode} map view`} stops={route.mapStops || []} />

              <div className="stop-list">
                {route.stops.map((stop) => (
                  <div key={stop._id} className="stop-card">
                    <div>
                      <strong>
                        {stop.sequence}. {stop.customer?.name}
                      </strong>
                      <p>{stop.customer?.address || stop.order?.deliveryAddress}</p>
                      <small>
                        {stop.order?.quantity || stop.deliveredCans || 0} cans | ETA {stop.eta || "TBD"}
                      </small>
                    </div>
                    <div className="stop-actions stacked">
                      <StatusBadge value={stop.status} />
                      <button
                        type="button"
                        className="ghost-button"
                        onClick={() => updateStop(route._id, stop, "in_progress")}
                      >
                        Start
                      </button>
                      <button
                        type="button"
                        className="primary-button inline"
                        onClick={() => updateStop(route._id, stop, "completed")}
                      >
                        Complete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>
      </Panel>

      <Panel title="Create Route" subtitle="Spin up a new driver run and attach open orders.">
        <FormGrid onSubmit={onSubmit}>
          <input
            className="input"
            placeholder="Driver name"
            value={form.driverName}
            onChange={(event) => setFormValue("route", "driverName", event.target.value)}
            required
          />
          <input
            className="input"
            placeholder="Driver phone"
            value={form.driverPhone}
            onChange={(event) => setFormValue("route", "driverPhone", event.target.value)}
          />
          <input
            className="input"
            placeholder="Vehicle number"
            value={form.vehicleNumber}
            onChange={(event) => setFormValue("route", "vehicleNumber", event.target.value)}
            required
          />
          <input
            className="input"
            placeholder="Zone"
            value={form.zone}
            onChange={(event) => setFormValue("route", "zone", event.target.value)}
            required
          />
          <input
            className="input"
            type="datetime-local"
            value={form.scheduledFor}
            onChange={(event) => setFormValue("route", "scheduledFor", event.target.value)}
            required
          />
          <div className="checkbox-stack">
            <strong>Attach open orders</strong>
            {routeAssignableOrders.length === 0 && (
              <p className="muted-copy">No unassigned open orders yet.</p>
            )}
            {routeAssignableOrders.map((order) => {
              const checked = form.selectedOrderIds.includes(order._id);
              return (
                <label key={order._id} className="checkbox-row">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={(event) =>
                      setFormValue(
                        "route",
                        "selectedOrderIds",
                        event.target.checked
                          ? [...form.selectedOrderIds, order._id]
                          : form.selectedOrderIds.filter((id) => id !== order._id)
                      )
                    }
                  />
                  <span>
                    {order.orderCode} | {order.customer?.name} | {order.quantity} cans
                  </span>
                </label>
              );
            })}
          </div>
          <button className="primary-button" disabled={Boolean(submitting)}>
            {submitting === "Route created" ? "Saving..." : "Create route"}
          </button>
        </FormGrid>
      </Panel>
    </section>
  );
}

export default RoutesView;
