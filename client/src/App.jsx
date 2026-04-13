import { useEffect, useState } from "react";
import { apiRequest } from "./api";
import { NAV_ITEMS, ROLE_OPTIONS } from "./constants";
import { formatCurrency, formatDate, getInitialForms } from "./utils";
import CustomersView from "./views/CustomersView";
import CustomerPortalView from "./views/CustomerPortalView";
import DashboardView from "./views/DashboardView";
import DriverView from "./views/DriverView";
import InventoryView from "./views/InventoryView";
import OrdersView from "./views/OrdersView";
import PaymentsView from "./views/PaymentsView";
import RoutesView from "./views/RoutesView";

function App() {
  const [role, setRole] = useState("admin");
  const [activeView, setActiveView] = useState("dashboard");
  const [data, setData] = useState({
    dashboard: null,
    orders: [],
    routes: [],
    inventory: [],
    customers: [],
    payments: [],
  });
  const [driverData, setDriverData] = useState({
    drivers: [],
    routes: [],
    deliveryLogs: [],
  });
  const [customerPortal, setCustomerPortal] = useState({
    customer: null,
    orders: [],
    notifications: [],
  });
  const [selectedDriver, setSelectedDriver] = useState("");
  const [selectedCustomerId, setSelectedCustomerId] = useState("");
  const [filters, setFilters] = useState({
    orderSearch: "",
    orderStatus: "all",
    orderPaymentStatus: "all",
    routeStatus: "all",
    inventorySearch: "",
    inventoryAlertOnly: false,
    customerSearch: "",
    customerDueOnly: false,
    paymentSearch: "",
    paymentMethod: "all",
  });
  const [forms, setForms] = useState(getInitialForms);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState("");
  const [lastSynced, setLastSynced] = useState(null);

  async function loadAdminData(showLoader = false) {
    try {
      if (showLoader) {
        setLoading(true);
      }

      setError("");
      const [dashboard, orders, routes, inventory, customers, payments] = await Promise.all([
        apiRequest("/dashboard"),
        apiRequest("/orders"),
        apiRequest("/routes"),
        apiRequest("/inventory"),
        apiRequest("/customers"),
        apiRequest("/payments"),
      ]);

      setData({
        dashboard,
        orders: orders.data,
        routes: routes.data,
        inventory: inventory.data,
        customers: customers.data,
        payments: payments.data,
      });
      setLastSynced(new Date());
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  async function loadDriverData(showLoader = false, driverName = selectedDriver) {
    try {
      if (showLoader) {
        setLoading(true);
      }

      setError("");
      const query = driverName ? `?driverName=${encodeURIComponent(driverName)}` : "";
      const result = await apiRequest(`/driver/overview${query}`);
      setDriverData(result);
      setLastSynced(new Date());
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  async function loadCustomerPortal(showLoader = false, customerId = selectedCustomerId) {
    if (!customerId) {
      setCustomerPortal({
        customer: null,
        orders: [],
        notifications: [],
      });
      return;
    }

    try {
      if (showLoader) {
        setLoading(true);
      }

      setError("");
      const result = await apiRequest(`/customers/${customerId}/portal`);
      setCustomerPortal(result);
      setLastSynced(new Date());
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAdminData(true);
  }, []);

  useEffect(() => {
    if (role === "driver") {
      loadDriverData(true);
    }
  }, [role, selectedDriver]);

  useEffect(() => {
    if (role === "customer") {
      loadCustomerPortal(true);
    }
  }, [role, selectedCustomerId]);

  useEffect(() => {
    const customer = data.customers.find((item) => item._id === forms.order.customerId);
    if (customer && !forms.order.deliveryAddress) {
      setForms((current) => ({
        ...current,
        order: {
          ...current.order,
          deliveryAddress: customer.address,
        },
      }));
    }
  }, [forms.order.customerId, forms.order.deliveryAddress, data.customers]);

  function setFormValue(formName, field, value) {
    setForms((current) => ({
      ...current,
      [formName]: {
        ...current[formName],
        [field]: value,
      },
    }));
  }

  function resetForm(formName) {
    const nextForms = getInitialForms();
    setForms((current) => ({
      ...current,
      [formName]: nextForms[formName],
    }));
  }

  async function runMutation(label, task, options = {}) {
    const { formName, reloadAdmin = true, reloadDriver = false, reloadCustomer = false } = options;

    try {
      setSubmitting(label);
      setError("");
      await task();
      if (formName) {
        resetForm(formName);
      }
      setNotice(`${label} successful.`);

      const reloads = [];
      if (reloadAdmin) {
        reloads.push(loadAdminData());
      }
      if (reloadDriver) {
        reloads.push(loadDriverData(false));
      }
      if (reloadCustomer && selectedCustomerId) {
        reloads.push(loadCustomerPortal(false));
      }
      await Promise.all(reloads);
    } catch (mutationError) {
      setError(mutationError.message);
    } finally {
      setSubmitting("");
    }
  }

  const filteredOrders = data.orders.filter((order) => {
    const search = filters.orderSearch.trim().toLowerCase();
    const matchesSearch =
      !search ||
      order.orderCode.toLowerCase().includes(search) ||
      order.customer?.name.toLowerCase().includes(search) ||
      order.customer?.phone?.includes(search);

    const matchesStatus =
      filters.orderStatus === "all" || order.status === filters.orderStatus;
    const matchesPayment =
      filters.orderPaymentStatus === "all" ||
      order.paymentStatus === filters.orderPaymentStatus;

    return matchesSearch && matchesStatus && matchesPayment;
  });

  const filteredRoutes = data.routes.filter(
    (route) => filters.routeStatus === "all" || route.status === filters.routeStatus
  );

  const filteredInventory = data.inventory.filter((item) => {
    const search = filters.inventorySearch.trim().toLowerCase();
    const matchesSearch =
      !search ||
      item.name.toLowerCase().includes(search) ||
      item.itemCode.toLowerCase().includes(search) ||
      item.supplierName?.toLowerCase().includes(search);

    return matchesSearch && (!filters.inventoryAlertOnly || item.isLowStock);
  });

  const filteredCustomers = data.customers.filter((customer) => {
    const search = filters.customerSearch.trim().toLowerCase();
    const matchesSearch =
      !search ||
      customer.name.toLowerCase().includes(search) ||
      customer.customerCode.toLowerCase().includes(search) ||
      customer.phone.includes(search);

    return matchesSearch && (!filters.customerDueOnly || customer.dueBalance > 0);
  });

  const filteredPayments = data.payments.filter((payment) => {
    const search = filters.paymentSearch.trim().toLowerCase();
    const matchesSearch =
      !search ||
      payment.paymentCode.toLowerCase().includes(search) ||
      payment.customer?.name.toLowerCase().includes(search) ||
      payment.transactionId?.toLowerCase().includes(search);

    return matchesSearch && (
      filters.paymentMethod === "all" || payment.method === filters.paymentMethod
    );
  });

  const routeAssignableOrders = data.orders.filter(
    (order) => !order.route && order.status !== "delivered" && order.status !== "cancelled"
  );

  const paymentOrderOptions = data.orders.filter((order) => {
    if (!forms.payment.customerId) {
      return order.paymentStatus !== "paid";
    }

    return (
      order.customer?._id === forms.payment.customerId && order.paymentStatus !== "paid"
    );
  });

  function getCustomerOrderPrice(canSize) {
    if (canSize === "10L") {
      return 50;
    }
    if (canSize === "25L") {
      return 110;
    }
    return 90;
  }

  function getScheduledDateFromSlot(dateString, timeSlot) {
    const [timePart] = timeSlot.split(" - ");
    const [time, meridiem] = timePart.split(" ");
    const [hoursRaw, minutesRaw] = time.split(":").map(Number);
    let hours = hoursRaw;
    if (meridiem === "PM" && hours !== 12) {
      hours += 12;
    }
    if (meridiem === "AM" && hours === 12) {
      hours = 0;
    }
    const result = new Date(`${dateString}T00:00:00`);
    result.setHours(hours, minutesRaw, 0, 0);
    return result.toISOString();
  }

  const actions = {
    createCustomer: (event) => {
      event.preventDefault();
      return runMutation(
        "Customer created",
        () =>
          apiRequest("/customers", {
            method: "POST",
            body: JSON.stringify(forms.customer),
          }),
        { formName: "customer" }
      );
    },
    createOrder: (event) => {
      event.preventDefault();
      return runMutation(
        "Order created",
        () =>
          apiRequest("/orders", {
            method: "POST",
            body: JSON.stringify(forms.order),
          }),
        { formName: "order" }
      );
    },
    createRoute: (event) => {
      event.preventDefault();
      const stops = forms.route.selectedOrderIds
        .map((orderId, index) => {
          const order = data.orders.find((item) => item._id === orderId);
          if (!order) {
            return null;
          }

          return {
            orderId: order._id,
            customerId: order.customer?._id,
            sequence: index + 1,
            eta: order.timeSlot || "TBD",
            status: "pending",
          };
        })
        .filter(Boolean);

      return runMutation(
        "Route created",
        () =>
          apiRequest("/routes", {
            method: "POST",
            body: JSON.stringify({
              driverName: forms.route.driverName,
              driverPhone: forms.route.driverPhone,
              vehicleNumber: forms.route.vehicleNumber,
              zone: forms.route.zone,
              scheduledFor: forms.route.scheduledFor,
              stops,
            }),
          }),
        { formName: "route" }
      );
    },
    createInventory: (event) => {
      event.preventDefault();
      return runMutation(
        "Inventory item created",
        () =>
          apiRequest("/inventory", {
            method: "POST",
            body: JSON.stringify(forms.inventory),
          }),
        { formName: "inventory" }
      );
    },
    createPayment: (event) => {
      event.preventDefault();
      return runMutation(
        "Payment recorded",
        () =>
          apiRequest("/payments", {
            method: "POST",
            body: JSON.stringify(forms.payment),
          }),
        { formName: "payment" }
      );
    },
    createCustomerOrder: (event) => {
      event.preventDefault();
      if (!selectedCustomerId) {
        setError("Choose a customer account before placing an order.");
        return Promise.resolve();
      }

      const scheduledFor = getScheduledDateFromSlot(
        forms.customerOrder.deliveryDate,
        forms.customerOrder.timeSlot
      );
      const pricePerCan = getCustomerOrderPrice(forms.customerOrder.canSize);

      return runMutation(
        "Customer order placed",
        () =>
          apiRequest("/orders", {
            method: "POST",
            body: JSON.stringify({
              customerId: selectedCustomerId,
              canSize: forms.customerOrder.canSize,
              quantity: Number(forms.customerOrder.quantity),
              pricePerCan,
              scheduledFor,
              status: "pending",
              source: "portal",
              deliveryAddress: forms.customerOrder.deliveryAddress,
              timeSlot: forms.customerOrder.timeSlot,
              paymentMethod: forms.customerOrder.paymentMethod,
              notes: forms.customerOrder.notes,
            }),
          }),
        { formName: "customerOrder", reloadCustomer: true }
      );
    },
    updateOrderStatus: (orderId, status) =>
      runMutation(
        "Order status updated",
        () =>
          apiRequest(`/orders/${orderId}/status`, {
            method: "PATCH",
            body: JSON.stringify({ status }),
          }),
        { reloadCustomer: true }
      ),
    updateRouteStatus: (routeId, status) =>
      runMutation(
        "Route status updated",
        () =>
          apiRequest(`/routes/${routeId}/status`, {
            method: "PATCH",
            body: JSON.stringify({ status }),
          }),
        { reloadDriver: true }
      ),
    updateStop: (routeId, stop, status) =>
      runMutation(
        "Route stop updated",
        () =>
          apiRequest(`/routes/${routeId}/stops/${stop._id}`, {
            method: "PATCH",
            body: JSON.stringify({
              status,
              deliveredCans: stop.order?.quantity || stop.deliveredCans || 0,
            }),
          }),
        { reloadDriver: true, reloadCustomer: true }
      ),
    deliverStop: (routeId, stop, payload) =>
      runMutation(
        "Delivery completed",
        () =>
          apiRequest(`/driver/routes/${routeId}/stops/${stop._id}/deliver`, {
            method: "POST",
            body: JSON.stringify(payload),
          }),
        { reloadDriver: true, reloadCustomer: true }
      ),
    restockInventory: (itemId) => {
      const quantity = Number(window.prompt("Add stock quantity", "20"));
      if (!quantity) {
        return Promise.resolve();
      }

      return runMutation(
        "Inventory restocked",
        () =>
          apiRequest(`/inventory/${itemId}/restock`, {
            method: "POST",
            body: JSON.stringify({ quantity }),
          }),
        {}
      );
    },
    updateCustomerStatus: (customerId, status) =>
      runMutation(
        "Customer updated",
        () =>
          apiRequest(`/customers/${customerId}`, {
            method: "PATCH",
            body: JSON.stringify({ status }),
          }),
        { reloadCustomer: customerId === selectedCustomerId }
      ),
  };

  if (loading && !data.dashboard) {
    return <div className="loading-screen">Loading AquaFlow platform...</div>;
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div>
          <p className="eyebrow">AquaFlow</p>
          <h1>Distribution Platform</h1>
          <p className="sidebar-copy">
            Admin control, driver delivery workflow, and customer ordering in one responsive app.
          </p>
        </div>

        <div className="role-switch">
          {ROLE_OPTIONS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`role-button ${role === item.id ? "active" : ""}`}
              onClick={() => setRole(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>

        {role === "admin" && (
          <nav className="nav-list">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`nav-button ${activeView === item.id ? "active" : ""}`}
                onClick={() => setActiveView(item.id)}
              >
                {item.label}
              </button>
            ))}
          </nav>
        )}

        <div className="sidebar-card">
          <span className="eyebrow">Live sync</span>
          <strong>{lastSynced ? formatDate(lastSynced) : "Pending"}</strong>
          <button
            type="button"
            className="secondary-button"
            onClick={() => {
              if (role === "admin") {
                loadAdminData(true);
              }
              if (role === "driver") {
                loadDriverData(true);
              }
              if (role === "customer") {
                loadCustomerPortal(true);
              }
            }}
            disabled={loading}
          >
            Refresh data
          </button>
        </div>
      </aside>

      <main className="main-area">
        {notice && <div className="notice success">{notice}</div>}
        {error && <div className="notice error">{error}</div>}

        {role === "admin" && (
          <>
            <header className="hero">
              <div>
                <p className="eyebrow">Admin Command Center</p>
                <h2>Run routes, customers, orders, inventory, payments, and alerts from one place.</h2>
                <p className="hero-copy">
                  AquaFlow now includes full admin, driver, and customer experiences on top of a
                  real Mongo-connected backend.
                </p>
              </div>
              <div className="hero-stat">
                <span>Outstanding dues</span>
                <strong>{formatCurrency(data.dashboard?.metrics?.outstandingDues)}</strong>
                <small>
                  {data.dashboard?.metrics?.deliveriesToday ?? 0} deliveries today and{" "}
                  {data.dashboard?.metrics?.activeRoutes ?? 0} active routes
                </small>
              </div>
            </header>

            {activeView === "dashboard" && (
              <DashboardView dashboard={data.dashboard} orders={data.orders} />
            )}
            {activeView === "orders" && (
              <OrdersView
                customers={data.customers}
                filteredOrders={filteredOrders}
                filters={filters}
                form={forms.order}
                routes={data.routes}
                setFilters={setFilters}
                setFormValue={setFormValue}
                submitting={submitting}
                updateOrderStatus={actions.updateOrderStatus}
                onSubmit={actions.createOrder}
              />
            )}
            {activeView === "routes" && (
              <RoutesView
                filters={filters}
                filteredRoutes={filteredRoutes}
                form={forms.route}
                routeAssignableOrders={routeAssignableOrders}
                setFilters={setFilters}
                setFormValue={setFormValue}
                submitting={submitting}
                updateRouteStatus={actions.updateRouteStatus}
                updateStop={actions.updateStop}
                onSubmit={actions.createRoute}
              />
            )}
            {activeView === "inventory" && (
              <InventoryView
                filters={filters}
                filteredInventory={filteredInventory}
                form={forms.inventory}
                restockInventory={actions.restockInventory}
                setFilters={setFilters}
                setFormValue={setFormValue}
                submitting={submitting}
                onSubmit={actions.createInventory}
              />
            )}
            {activeView === "customers" && (
              <CustomersView
                filteredCustomers={filteredCustomers}
                filters={filters}
                form={forms.customer}
                setFilters={setFilters}
                setFormValue={setFormValue}
                submitting={submitting}
                updateCustomerStatus={actions.updateCustomerStatus}
                onSubmit={actions.createCustomer}
              />
            )}
            {activeView === "payments" && (
              <PaymentsView
                customers={data.customers}
                filteredPayments={filteredPayments}
                filters={filters}
                form={forms.payment}
                paymentOrderOptions={paymentOrderOptions}
                setFilters={setFilters}
                setFormValue={setFormValue}
                submitting={submitting}
                onSubmit={actions.createPayment}
              />
            )}
          </>
        )}

        {role === "driver" && (
          <DriverView
            data={driverData}
            loading={loading}
            selectedDriver={selectedDriver}
            setSelectedDriver={setSelectedDriver}
            onRefresh={() => loadDriverData(true)}
            onDeliver={actions.deliverStop}
            submitting={submitting}
          />
        )}

        {role === "customer" && (
          <CustomerPortalView
            customers={data.customers}
            selectedCustomerId={selectedCustomerId}
            setSelectedCustomerId={setSelectedCustomerId}
            portalData={customerPortal}
            form={forms.customerOrder}
            setFormValue={setFormValue}
            submitting={submitting}
            onSubmit={actions.createCustomerOrder}
            onRefresh={() => loadCustomerPortal(true)}
          />
        )}
      </main>
    </div>
  );
}

export default App;
