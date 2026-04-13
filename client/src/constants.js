export const ROLE_OPTIONS = [
  { id: "admin", label: "Admin" },
  { id: "driver", label: "Driver" },
  { id: "customer", label: "Customer" },
];

export const NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard" },
  { id: "orders", label: "Orders" },
  { id: "routes", label: "Routes" },
  { id: "inventory", label: "Inventory" },
  { id: "customers", label: "Customers" },
  { id: "payments", label: "Payments" },
];

export const ORDER_STATUS_OPTIONS = [
  "pending",
  "packed",
  "out_for_delivery",
  "delivered",
  "cancelled",
];

export const ROUTE_STATUS_OPTIONS = ["scheduled", "in_progress", "completed"];
export const PAYMENT_METHOD_OPTIONS = ["cash", "upi", "bank_transfer", "card"];
export const TIME_SLOT_OPTIONS = [
  "08:00 AM - 10:00 AM",
  "09:00 AM - 11:00 AM",
  "11:00 AM - 01:00 PM",
  "12:00 PM - 02:00 PM",
  "03:00 PM - 05:00 PM",
];
