import { Customer } from "../models/Customer.js";
import { Order } from "../models/Order.js";
import { Route } from "../models/Route.js";
import { createCode } from "../utils/codes.js";
import { syncCanStockForOrder } from "../utils/inventory.js";
import { refreshCustomerLedger, refreshOrderPaymentStatus } from "../utils/ledger.js";
import { pushTrackingEvent } from "../utils/orders.js";

export function deriveRouteStatus(stops) {
  if (stops.length > 0 && stops.every((stop) => stop.status === "completed")) {
    return "completed";
  }

  if (stops.some((stop) => stop.status === "in_progress" || stop.status === "completed")) {
    return "in_progress";
  }

  return "scheduled";
}

async function populateRoute(routeId) {
  return Route.findById(routeId)
    .populate("stops.customer", "name area phone address location")
    .populate("stops.order", "orderCode quantity status paymentStatus canSize deliveryAddress")
    .lean();
}

export async function listRoutes(req, res, next) {
  try {
    const { status, driverName, today } = req.query;
    const filter = {};

    if (status && status !== "all") {
      filter.status = status;
    }

    if (driverName && driverName !== "all") {
      filter.driverName = driverName;
    }

    if (today === "true") {
      const start = new Date();
      start.setHours(0, 0, 0, 0);
      const end = new Date(start);
      end.setDate(end.getDate() + 1);
      filter.scheduledFor = {
        $gte: start,
        $lt: end,
      };
    }

    const routes = await Route.find(filter)
      .populate("stops.customer", "name area phone address location")
      .populate("stops.order", "orderCode quantity status paymentStatus canSize deliveryAddress")
      .sort({ scheduledFor: -1 });

    const decorated = routes.map((route) => {
      const totalStops = route.stops.length;
      const completedStops = route.stops.filter((stop) => stop.status === "completed").length;

      return {
        ...route.toObject(),
        totalStops,
        completedStops,
        progress: totalStops === 0 ? 0 : Math.round((completedStops / totalStops) * 100),
        mapStops: route.stops.map((stop) => ({
          id: stop._id,
          label: stop.customer?.name,
          address: stop.customer?.address || stop.order?.deliveryAddress,
          sequence: stop.sequence,
          status: stop.status,
          location: stop.customer?.location,
        })),
      };
    });

    res.json({
      data: decorated,
      total: decorated.length,
    });
  } catch (error) {
    next(error);
  }
}

export async function createRoute(req, res, next) {
  try {
    const { driverName, driverPhone, vehicleNumber, zone, scheduledFor, stops = [] } = req.body;

    const normalizedStops = await Promise.all(
      stops.map(async (stop, index) => {
        const customer = await Customer.findById(stop.customerId);

        if (!customer) {
          const error = new Error("One of the selected customers was not found.");
          error.statusCode = 404;
          throw error;
        }

        return {
          customer: customer._id,
          order: stop.orderId || undefined,
          sequence: Number(stop.sequence) || index + 1,
          eta: stop.eta || "TBD",
          status: stop.status || "pending",
          deliveredCans: Number(stop.deliveredCans) || 0,
          completedAt: stop.status === "completed" ? new Date() : undefined,
        };
      })
    );

    const route = await Route.create({
      routeCode: createCode("RTE"),
      driverName,
      driverPhone,
      vehicleNumber,
      zone,
      scheduledFor,
      status: deriveRouteStatus(normalizedStops),
      stops: normalizedStops,
    });

    await Promise.all(
      normalizedStops
        .filter((stop) => stop.order)
        .map((stop) =>
          Order.findByIdAndUpdate(stop.order, {
            route: route._id,
          })
        )
    );

    res.status(201).json(await populateRoute(route._id));
  } catch (error) {
    next(error);
  }
}

export async function updateRouteStatus(req, res, next) {
  try {
    const route = await Route.findById(req.params.id);

    if (!route) {
      const error = new Error("Route not found.");
      error.statusCode = 404;
      throw error;
    }

    route.status = req.body.status;
    await route.save();

    res.json(await populateRoute(route._id));
  } catch (error) {
    next(error);
  }
}

export async function updateRouteStop(req, res, next) {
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

    const previousStopStatus = stop.status;
    const nextStopStatus = req.body.status ?? stop.status;

    stop.status = nextStopStatus;
    stop.deliveredCans = Number(req.body.deliveredCans ?? stop.deliveredCans ?? 0);
    stop.completedAt = nextStopStatus === "completed" ? new Date() : undefined;

    route.status = deriveRouteStatus(route.stops);
    await route.save();

    if (stop.order) {
      const order = await Order.findById(stop.order);

      if (order) {
        const previousOrderStatus = order.status;
        const nextOrderStatus =
          nextStopStatus === "completed"
            ? "delivered"
            : previousStopStatus === "completed"
              ? "out_for_delivery"
              : order.status;

        await syncCanStockForOrder(previousOrderStatus, nextOrderStatus, order.quantity);

        order.status = nextOrderStatus;
        order.deliveredAt = nextOrderStatus === "delivered" ? new Date() : undefined;
        pushTrackingEvent(order, nextOrderStatus);
        await order.save();

        await refreshOrderPaymentStatus(order._id);
        await refreshCustomerLedger(order.customer);
      }
    }

    res.json(await populateRoute(route._id));
  } catch (error) {
    next(error);
  }
}
