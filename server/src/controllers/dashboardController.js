import { Customer } from "../models/Customer.js";
import { DeliveryLog } from "../models/DeliveryLog.js";
import { InventoryItem } from "../models/InventoryItem.js";
import { Notification } from "../models/Notification.js";
import { Order } from "../models/Order.js";
import { Payment } from "../models/Payment.js";
import { Route } from "../models/Route.js";

function startOfDay(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function startOfMonth(date) {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

export async function getDashboardOverview(req, res, next) {
  try {
    const now = new Date();
    const todayStart = startOfDay(now);
    const monthStart = startOfMonth(now);

    const [
      totalOrders,
      cansDeliveredTodayAgg,
      revenueAgg,
      revenueTodayAgg,
      stockAgg,
      activeRoutes,
      outstandingDuesAgg,
      lowStockItems,
      orderBreakdown,
      recentOrders,
      routes,
      topDueCustomers,
      recentPayments,
      recentNotifications,
      deliveriesTodayAgg,
      paymentMethodAgg,
      revenueTrendAgg,
    ] = await Promise.all([
      Order.countDocuments({ status: { $ne: "cancelled" } }),
      Order.aggregate([
        { $match: { status: "delivered", deliveredAt: { $gte: todayStart } } },
        { $group: { _id: null, total: { $sum: "$quantity" } } },
      ]),
      Payment.aggregate([
        { $match: { status: "completed" } },
        { $group: { _id: null, total: { $sum: "$amount" } } },
      ]),
      Payment.aggregate([
        { $match: { status: "completed", paidAt: { $gte: todayStart } } },
        { $group: { _id: null, total: { $sum: "$amount" } } },
      ]),
      InventoryItem.aggregate([{ $group: { _id: null, total: { $sum: "$currentStock" } } }]),
      Route.countDocuments({
        status: { $in: ["scheduled", "in_progress"] },
        scheduledFor: { $gte: monthStart },
      }),
      Customer.aggregate([{ $group: { _id: null, total: { $sum: "$dueBalance" } } }]),
      InventoryItem.find({ $expr: { $lte: ["$currentStock", "$reorderLevel"] } })
        .sort({ currentStock: 1 })
        .limit(5)
        .lean(),
      Order.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
      Order.find()
        .populate("customer", "name area phone customerCode")
        .populate("route", "routeCode driverName zone")
        .sort({ createdAt: -1 })
        .limit(6)
        .lean(),
      Route.find()
        .populate("stops.customer", "name area")
        .sort({ scheduledFor: -1 })
        .limit(5)
        .lean(),
      Customer.find({ dueBalance: { $gt: 0 } }).sort({ dueBalance: -1 }).limit(5).lean(),
      Payment.find()
        .populate("customer", "name")
        .populate("order", "orderCode")
        .sort({ paidAt: -1 })
        .limit(6)
        .lean(),
      Notification.find()
        .populate("customer", "name customerCode")
        .populate("order", "orderCode")
        .sort({ createdAt: -1 })
        .limit(6)
        .lean(),
      DeliveryLog.aggregate([
        { $match: { deliveredAt: { $gte: todayStart } } },
        { $group: { _id: null, total: { $sum: 1 } } },
      ]),
      Payment.aggregate([
        { $match: { status: "completed" } },
        { $group: { _id: "$method", total: { $sum: "$amount" }, count: { $sum: 1 } } },
      ]),
      Payment.aggregate([
        { $match: { status: "completed", paidAt: { $gte: monthStart } } },
        {
          $group: {
            _id: {
              year: { $year: "$paidAt" },
              month: { $month: "$paidAt" },
              day: { $dayOfMonth: "$paidAt" },
            },
            total: { $sum: "$amount" },
          },
        },
        { $sort: { "_id.year": 1, "_id.month": 1, "_id.day": 1 } },
      ]),
    ]);

    const orderStatusMap = orderBreakdown.reduce((accumulator, item) => {
      accumulator[item._id] = item.count;
      return accumulator;
    }, {});

    const routeProgress = routes.map((route) => {
      const totalStops = route.stops.length;
      const completedStops = route.stops.filter((stop) => stop.status === "completed").length;

      return {
        _id: route._id,
        routeCode: route.routeCode,
        driverName: route.driverName,
        zone: route.zone,
        status: route.status,
        scheduledFor: route.scheduledFor,
        totalStops,
        completedStops,
        progress: totalStops === 0 ? 0 : Math.round((completedStops / totalStops) * 100),
      };
    });

    const revenueTrendMap = new Map(
      revenueTrendAgg.map((item) => [
        `${item._id.year}-${item._id.month}-${item._id.day}`,
        item.total,
      ])
    );

    const revenueTrend = Array.from({ length: 7 }).map((_, index) => {
      const date = new Date(todayStart);
      date.setDate(date.getDate() - (6 - index));
      const key = `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;

      return {
        label: date.toLocaleDateString("en-IN", { weekday: "short" }),
        date,
        total: revenueTrendMap.get(key) ?? 0,
      };
    });

    res.json({
      metrics: {
        totalOrders,
        cansDeliveredToday: cansDeliveredTodayAgg[0]?.total ?? 0,
        stockOnHand: stockAgg[0]?.total ?? 0,
        totalRevenue: revenueAgg[0]?.total ?? 0,
        revenueToday: revenueTodayAgg[0]?.total ?? 0,
        activeRoutes,
        outstandingDues: outstandingDuesAgg[0]?.total ?? 0,
        lowStockCount: lowStockItems.length,
        deliveriesToday: deliveriesTodayAgg[0]?.total ?? 0,
      },
      orderStatus: orderStatusMap,
      revenueTrend,
      routeProgress,
      lowStockItems,
      topDueCustomers,
      recentOrders,
      recentPayments,
      recentNotifications,
      paymentMethods: paymentMethodAgg,
    });
  } catch (error) {
    next(error);
  }
}
