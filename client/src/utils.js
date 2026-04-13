import { TIME_SLOT_OPTIONS } from "./constants";

export function toDateTimeInput(date) {
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);
}

export function formatCurrency(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value || 0);
}

export function formatDate(value, withTime = true) {
  if (!value) {
    return "Not set";
  }

  return new Date(value).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: withTime ? "2-digit" : undefined,
    minute: withTime ? "2-digit" : undefined,
  });
}

export function getInitialForms() {
  const appointment = new Date();
  appointment.setHours(appointment.getHours() + 1);
  const paymentDate = new Date();
  const deliveryDate = new Date();
  deliveryDate.setDate(deliveryDate.getDate() + 1);

  return {
    customer: {
      name: "",
      phone: "",
      email: "",
      address: "",
      area: "",
      canPlan: "weekly",
      status: "active",
      notes: "",
    },
    order: {
      customerId: "",
      canSize: "20L",
      quantity: 1,
      pricePerCan: 90,
      scheduledFor: toDateTimeInput(appointment),
      routeId: "",
      status: "pending",
      source: "phone",
      deliveryAddress: "",
      timeSlot: TIME_SLOT_OPTIONS[0],
      paymentMethod: "cash",
      notes: "",
    },
    route: {
      driverName: "",
      driverPhone: "",
      vehicleNumber: "",
      zone: "",
      scheduledFor: toDateTimeInput(appointment),
      selectedOrderIds: [],
    },
    inventory: {
      name: "",
      category: "water_can",
      unit: "pcs",
      currentStock: 0,
      reorderLevel: 0,
      maxCapacity: 0,
      supplierName: "",
      notes: "",
    },
    payment: {
      customerId: "",
      orderId: "",
      amount: "",
      method: "upi",
      status: "completed",
      transactionId: "",
      paidAt: toDateTimeInput(paymentDate),
      notes: "",
    },
    customerOrder: {
      canSize: "20L",
      quantity: 1,
      deliveryDate: toDateTimeInput(deliveryDate).slice(0, 10),
      timeSlot: TIME_SLOT_OPTIONS[0],
      deliveryAddress: "",
      paymentMethod: "cash",
      notes: "",
    },
  };
}
