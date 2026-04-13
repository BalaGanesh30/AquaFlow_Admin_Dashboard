import { Customer } from "../models/Customer.js";
import { Order } from "../models/Order.js";
import { Route } from "../models/Route.js";
import { createCode } from "../utils/codes.js";
import { syncCanStockForOrder } from "../utils/inventory.js";
import { refreshCustomerLedger, refreshOrderPaymentStatus } from "../utils/ledger.js";
import { queueCustomerNotifications } from "../utils/notifications.js";
import { pushTrackingEvent } from "../utils/orders.js";

async function getPopulatedOrder(orderId) {
  return Order.findById(orderId)
    .populate("customer", "name phone area address customerCode dueBalance location")
    .populate("route", "routeCode driverName zone status");
}

async function attachOrderToRoute(routeId, order) {
  if (!routeId) {
    return;
  }

  const route = await Route.findById(routeId);

  if (!route) {
    const error = new Error("Selected route was not found.");
    error.statusCode = 404;
    throw error;
  }

  const lastSequence = route.stops.reduce(
    (highest, stop) => Math.max(highest, stop.sequence),
    0
  );

  route.stops.push({
    customer: order.customer,
    order: order._id,
    sequence: lastSequence + 1,
    eta: "TBD",
    status: "pending",
    deliveredCans: 0,
  });

  await route.save();
}

export async function listOrders(req, res, next) {
  try {
    const { status, paymentStatus, search, routeId, source, customerId } = req.query;
    const filter = {};

    if (status && status !== "all") {
      filter.status = status;
    }

    if (paymentStatus && paymentStatus !== "all") {
      filter.paymentStatus = paymentStatus;
    }

    if (routeId && routeId !== "all") {
      filter.route = routeId;
    }

    if (source && source !== "all") {
      filter.source = source;
    }

    if (customerId && customerId !== "all") {
      filter.customer = customerId;
    }

    if (search) {
      const regex = new RegExp(search, "i");
      const customers = await Customer.find({
        $or: [{ name: regex }, { phone: regex }, { customerCode: regex }],
      }).select("_id");

      filter.$or = [
        { orderCode: regex },
        { customer: { $in: customers.map((customer) => customer._id) } },
      ];
    }

    const orders = await Order.find(filter)
      .populate("customer", "name phone area address customerCode dueBalance location")
      .populate("route", "routeCode driverName zone status")
      .sort({ scheduledFor: -1, createdAt: -1 });

    res.json({
      data: orders,
      total: orders.length,
    });
  } catch (error) {
    next(error);
  }
}

export async function createOrder(req, res, next) {
  try {
    const {
      customerId,
      quantity,
      pricePerCan,
      scheduledFor,
      routeId,
      status = "pending",
      source = "phone",
      canSize = "20L",
      deliveryAddress,
      timeSlot,
      paymentMethod = "cash",
      notes,
    } = req.body;

    const customer = await Customer.findById(customerId);

    if (!customer) {
      const error = new Error("Customer not found.");
      error.statusCode = 404;
      throw error;
    }

    if (routeId) {
      const route = await Route.findById(routeId);

      if (!route) {
        const error = new Error("Selected route was not found.");
        error.statusCode = 404;
        throw error;
      }
    }

    const parsedQuantity = Number(quantity);
    const parsedPrice = Number(pricePerCan);
    const totalAmount = parsedQuantity * parsedPrice;

    const order = await Order.create({
      orderCode: createCode("ORD"),
      customer: customer._id,
      route: routeId || undefined,
      canSize,
      quantity: parsedQuantity,
      pricePerCan: parsedPrice,
      totalAmount,
      status,
      source,
      deliveryAddress: deliveryAddress || customer.address,
      timeSlot: timeSlot || "09:00 AM - 12:00 PM",
      paymentMethod,
      scheduledFor,
      deliveredAt: status === "delivered" ? new Date() : undefined,
      trackingEvents: [],
      notes,
    });

    pushTrackingEvent(order, "pending", "Order placed by customer or admin");
    if (status !== "pending") {
      pushTrackingEvent(order, status);
    }
    await order.save();

    if (status === "delivered") {
      await syncCanStockForOrder("pending", "delivered", order.quantity);
    }

    if (routeId) {
      await attachOrderToRoute(routeId, order);
    }

    await refreshOrderPaymentStatus(order._id);
    await refreshCustomerLedger(customer._id);

    const populated = await getPopulatedOrder(order._id);

    await queueCustomerNotifications({
      customer,
      order,
      template: "order_created",
      message: `AquaFlow order ${order.orderCode} confirmed for ${order.quantity} x ${order.canSize} cans.`,
      metadata: {
        status: order.status,
        paymentMethod: order.paymentMethod,
        deliveryAddress: order.deliveryAddress,
      },
    });

    res.status(201).json(populated);
  } catch (error) {
    next(error);
  }
}

export async function updateOrderStatus(req, res, next) {
  try {
    const { status } = req.body;
    const order = await Order.findById(req.params.id);

    if (!order) {
      const error = new Error("Order not found.");
      error.statusCode = 404;
      throw error;
    }

    const previousStatus = order.status;

    await syncCanStockForOrder(previousStatus, status, order.quantity);

    order.status = status;
    order.deliveredAt = status === "delivered" ? new Date() : undefined;
    pushTrackingEvent(order, status);
    await order.save();

    await refreshOrderPaymentStatus(order._id);
    await refreshCustomerLedger(order.customer);

    const populated = await getPopulatedOrder(order._id);

    await queueCustomerNotifications({
      customer: populated.customer,
      order,
      template: "order_status_updated",
      message: `AquaFlow update: order ${order.orderCode} is now ${status.replaceAll("_", " ")}.`,
      metadata: {
        status,
      },
    });

    res.json(populated);
  } catch (error) {
    next(error);
  }
}
