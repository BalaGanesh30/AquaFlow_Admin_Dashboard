import { Notification } from "../models/Notification.js";

export async function listNotifications(req, res, next) {
  try {
    const { customerId, orderId, channel } = req.query;
    const filter = {};

    if (customerId && customerId !== "all") {
      filter.customer = customerId;
    }

    if (orderId && orderId !== "all") {
      filter.order = orderId;
    }

    if (channel && channel !== "all") {
      filter.channel = channel;
    }

    const notifications = await Notification.find(filter)
      .populate("customer", "name customerCode")
      .populate("order", "orderCode")
      .sort({ createdAt: -1 })
      .limit(50);

    res.json({
      data: notifications,
      total: notifications.length,
    });
  } catch (error) {
    next(error);
  }
}

