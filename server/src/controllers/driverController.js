import { Customer } from "../models/Customer.js";
import { DeliveryLog } from "../models/DeliveryLog.js";
import { Order } from "../models/Order.js";
import { Payment } from "../models/Payment.js";
import { Route } from "../models/Route.js";
import { createCode } from "../utils/codes.js";
import { syncCanStockForOrder } from "../utils/inventory.js";
import { refreshCustomerLedger, refreshOrderPaymentStatus } from "../utils/ledger.js";
import { queueCustomerNotifications } from "../utils/notifications.js";
import { pushTrackingEvent } from "../utils/orders.js";
import { deriveRouteStatus } from "./routesController.js";

function getTodayRange() {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(end.getDate() + 1);
  return { start, end };
}

async function getDecoratedRoutes(filter) {
  const routes = await Route.find(filter)
    .populate("stops.customer", "name area phone address location")
    .populate(
      "stops.order",
      "orderCode quantity status paymentStatus canSize deliveryAddress timeSlot paymentMethod totalAmount"
    )
    .sort({ scheduledFor: 1 });

  return routes.map((route) => {
    const routeObject = route.toObject();
    const totalStops = routeObject.stops.length;
    const completedStops = routeObject.stops.filter((stop) => stop.status === "completed").length;

    return {
      ...routeObject,
      totalStops,
      completedStops,
      progress: totalStops === 0 ? 0 : Math.round((completedStops / totalStops) * 100),
      mapStops: routeObject.stops.map((stop) => ({
        id: stop._id,
        label: stop.customer?.name,
        address: stop.customer?.address || stop.order?.deliveryAddress,
        sequence: stop.sequence,
        status: stop.status,
        location: stop.customer?.location,
      })),
    };
  });
}

export async function getDriverOverview(req, res, next) {
  try {
    const { driverName } = req.query;
    const { start, end } = getTodayRange();

    const routeFilter = {
      scheduledFor: {
        $gte: start,
        $lt: end,
      },
    };

    if (driverName && driverName !== "all") {
      routeFilter.driverName = driverName;
    }

    const [drivers, routes] = await Promise.all([
      Route.distinct("driverName"),
      getDecoratedRoutes(routeFilter),
    ]);

    const routeIds = routes.map((route) => route._id);
    const logFilter = routeIds.length > 0 ? { route: { $in: routeIds } } : driverName ? { driverName } : {};
    const deliveryLogs = await DeliveryLog.find(logFilter)
      .populate("customer", "name customerCode")
      .populate("order", "orderCode")
      .sort({ deliveredAt: -1 })
      .limit(20);

    res.json({
      drivers,
      routes,
      deliveryLogs,
    });
  } catch (error) {
    next(error);
  }
}

export async function deliverRouteStop(req, res, next) {
  try {
    const route = await Route.findById(req.params.routeId);

    if (!route) {
      const error = new Error("Route not found.");
      error.statusCode = 404;
      throw error;
    }

    const stop = route.stops.id(req.params.stopId);

    if (!stop) {
      const error = new Error("Route stop not found.");
      error.statusCode = 404;
      throw error;
    }

    if (stop.status === "completed") {
      const error = new Error("This stop has already been delivered.");
      error.statusCode = 400;
      throw error;
    }

    const customer = await Customer.findById(stop.customer);

    if (!customer) {
      const error = new Error("Customer not found for this stop.");
      error.statusCode = 404;
      throw error;
    }

    const order = stop.order ? await Order.findById(stop.order) : null;
    const collectedAmount = Number(req.body.collectedAmount || 0);
    const paymentMethod = collectedAmount > 0 ? req.body.paymentMethod || "cash" : "none";
    const deliveredCans = Number(req.body.deliveredCans || order?.quantity || stop.deliveredCans || 0);

    if (order) {
      await syncCanStockForOrder(order.status, "delivered", order.quantity);
      order.status = "delivered";
      order.deliveredAt = new Date();
      pushTrackingEvent(order, "delivered", "Delivered by field driver");
      await order.save();
    }

    stop.status = "completed";
    stop.deliveredCans = deliveredCans;
    stop.completedAt = new Date();
    route.status = deriveRouteStatus(route.stops);
    await route.save();

    let payment = null;
    if (collectedAmount > 0) {
      payment = await Payment.create({
        paymentCode: createCode("PAY"),
        customer: customer._id,
        order: order?._id,
        amount: collectedAmount,
        method: paymentMethod,
        status: "completed",
        transactionId: req.body.transactionId || createCode("COL"),
        paidAt: new Date(),
        notes: req.body.notes || "Collected by driver during delivery",
      });
    }

    const deliveryLog = await DeliveryLog.create({
      route: route._id,
      stopId: String(stop._id),
      order: order?._id,
      customer: customer._id,
      driverName: route.driverName,
      address: customer.address,
      canCount: deliveredCans,
      collectedAmount,
      paymentMethod,
      notes: req.body.notes,
      deliveredAt: new Date(),
    });

    if (order) {
      await refreshOrderPaymentStatus(order._id);
    }
    await refreshCustomerLedger(customer._id);

    await queueCustomerNotifications({
      customer,
      order,
      template: "delivery_completed",
      message: `AquaFlow delivery completed for ${deliveredCans} cans${collectedAmount > 0 ? ` and payment of Rs. ${collectedAmount} collected` : ""}.`,
      metadata: {
        routeCode: route.routeCode,
        collectedAmount,
        paymentMethod,
      },
    });

    const routes = await getDecoratedRoutes({ _id: route._id });

    res.json({
      route: routes[0],
      deliveryLog,
      payment,
    });
  } catch (error) {
    next(error);
  }
}
