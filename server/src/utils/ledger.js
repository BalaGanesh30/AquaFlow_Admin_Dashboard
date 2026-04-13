import { Customer } from "../models/Customer.js";
import { Order } from "../models/Order.js";
import { Payment } from "../models/Payment.js";

export async function refreshOrderPaymentStatus(orderId) {
  const order = await Order.findById(orderId);

  if (!order) {
    return null;
  }

  const payments = await Payment.aggregate([
    {
      $match: {
        order: order._id,
        status: "completed",
      },
    },
    {
      $group: {
        _id: "$order",
        totalPaid: { $sum: "$amount" },
      },
    },
  ]);

  const totalPaid = payments[0]?.totalPaid ?? 0;
  const nextStatus =
    totalPaid >= order.totalAmount
      ? "paid"
      : totalPaid > 0
        ? "partial"
        : "pending";

  if (order.paymentStatus !== nextStatus) {
    order.paymentStatus = nextStatus;
    await order.save();
  }

  return order;
}

export async function refreshCustomerLedger(customerId) {
  const [orderTotals, paymentTotals] = await Promise.all([
    Order.aggregate([
      {
        $match: {
          customer: customerId,
          status: { $ne: "cancelled" },
        },
      },
      {
        $group: {
          _id: "$customer",
          totalAmount: { $sum: "$totalAmount" },
          totalCans: { $sum: "$quantity" },
          lastDeliveryAt: { $max: "$deliveredAt" },
        },
      },
    ]),
    Payment.aggregate([
      {
        $match: {
          customer: customerId,
          status: "completed",
        },
      },
      {
        $group: {
          _id: "$customer",
          totalPaid: { $sum: "$amount" },
        },
      },
    ]),
  ]);

  const customer = await Customer.findById(customerId);

  if (!customer) {
    return null;
  }

  const totalAmount = orderTotals[0]?.totalAmount ?? 0;
  const totalCans = orderTotals[0]?.totalCans ?? 0;
  const totalPaid = paymentTotals[0]?.totalPaid ?? 0;

  customer.totalCansOrdered = totalCans;
  customer.lifetimeValue = totalAmount;
  customer.dueBalance = Math.max(totalAmount - totalPaid, 0);
  customer.lastDeliveryAt = orderTotals[0]?.lastDeliveryAt ?? customer.lastDeliveryAt;

  await customer.save();
  return customer;
}

export async function refreshAllLedgers() {
  const customers = await Customer.find({}, "_id");

  await Promise.all(customers.map(({ _id }) => refreshCustomerLedger(_id)));

  const orders = await Order.find({}, "_id");
  await Promise.all(orders.map(({ _id }) => refreshOrderPaymentStatus(_id)));
}
