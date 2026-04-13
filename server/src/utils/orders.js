export const ORDER_STATUS_LABELS = {
  pending: "Order received",
  packed: "Preparing cans",
  out_for_delivery: "Driver on the way",
  delivered: "Delivered successfully",
  cancelled: "Order cancelled",
};

export function createTrackingEvent(status, note) {
  return {
    status,
    note: note || ORDER_STATUS_LABELS[status] || "Order updated",
    createdAt: new Date(),
  };
}

export function pushTrackingEvent(order, status, note) {
  if (!order.trackingEvents) {
    order.trackingEvents = [];
  }

  const lastEvent = order.trackingEvents[order.trackingEvents.length - 1];

  if (lastEvent?.status === status) {
    lastEvent.note = note || lastEvent.note;
    lastEvent.createdAt = new Date();
    return;
  }

  order.trackingEvents.push(createTrackingEvent(status, note));
}

export function isToday(date) {
  const now = new Date();
  return (
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate()
  );
}

