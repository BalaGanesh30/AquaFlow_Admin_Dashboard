import { Customer } from "../models/Customer.js";
import { Order } from "../models/Order.js";
import { Payment } from "../models/Payment.js";
import { createCode } from "../utils/codes.js";
import { refreshCustomerLedger, refreshOrderPaymentStatus } from "../utils/ledger.js";
import { queueCustomerNotifications } from "../utils/notifications.js";

export async function listPayments(req, res, next) {
  try {
    const { method, status, search, customerId } = req.query;
    const filter = {};

    if (method && method !== "all") {
      filter.method = method;
    }

    if (status && status !== "all") {
      filter.status = status;
    }

    if (customerId && customerId !== "all") {
      filter.customer = customerId;
    }

    if (search) {
      const regex = new RegExp(search, "i");
      const customers = await Customer.find({
        $or: [{ name: regex }, { customerCode: regex }, { phone: regex }],
      }).select("_id");

      const orders = await Order.find({
        orderCode: regex,
      }).select("_id");

      filter.$or = [
        { paymentCode: regex },
        { transactionId: regex },
        { customer: { $in: customers.map((customer) => customer._id) } },
        { order: { $in: orders.map((order) => order._id) } },
      ];
    }

    const payments = await Payment.find(filter)
      .populate("customer", "name customerCode phone")
      .populate("order", "orderCode totalAmount")
      .sort({ paidAt: -1 });

    res.json({
      data: payments,
      total: payments.length,
    });
  } catch (error) {
    next(error);
  }
}

export async function createPayment(req, res, next) {
  try {
    const {
      customerId,
      orderId,
      amount,
      method = "upi",
      status = "completed",
      transactionId,
      paidAt = new Date(),
      notes,
    } = req.body;

    const customer = await Customer.findById(customerId);
    let linkedOrder = null;

    if (!customer) {
      const error = new Error("Customer not found.");
      error.statusCode = 404;
      throw error;
    }

    if (orderId) {
      const order = await Order.findById(orderId);

      if (!order) {
        const error = new Error("Order not found.");
        error.statusCode = 404;
        throw error;
      }

      if (String(order.customer) !== String(customer._id)) {
        const error = new Error("Selected order does not belong to this customer.");
        error.statusCode = 400;
        throw error;
      }

      linkedOrder = order;
    }

    const payment = await Payment.create({
      paymentCode: createCode("PAY"),
      customer: customer._id,
      order: orderId || undefined,
      amount: Number(amount),
      method,
      status,
      transactionId,
      paidAt,
      notes,
    });

    if (orderId) {
      await refreshOrderPaymentStatus(orderId);
    }

    await refreshCustomerLedger(customer._id);

    if (status === "completed") {
      await queueCustomerNotifications({
        customer,
        order: linkedOrder,
        template: "payment_received",
        message: `AquaFlow received your payment of Rs. ${Number(amount)}${linkedOrder ? ` for order ${linkedOrder.orderCode}` : ""}.`,
        metadata: {
          amount: Number(amount),
          method,
          paymentStatus: status,
        },
      });
    }

    res.status(201).json(
      await Payment.findById(payment._id)
        .populate("customer", "name customerCode phone")
        .populate("order", "orderCode totalAmount")
    );
  } catch (error) {
    next(error);
  }
}
