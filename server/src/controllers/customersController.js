import { Customer } from "../models/Customer.js";
import { Notification } from "../models/Notification.js";
import { Order } from "../models/Order.js";
import { createCode } from "../utils/codes.js";

export async function listCustomers(req, res, next) {
  try {
    const { status, dueOnly, search, area } = req.query;
    const filter = {};

    if (status && status !== "all") {
      filter.status = status;
    }

    if (area && area !== "all") {
      filter.area = area;
    }

    if (dueOnly === "true") {
      filter.dueBalance = { $gt: 0 };
    }

    if (search) {
      const regex = new RegExp(search, "i");
      filter.$or = [
        { name: regex },
        { customerCode: regex },
        { phone: regex },
        { address: regex },
      ];
    }

    const customers = await Customer.find(filter).sort({ dueBalance: -1, createdAt: -1 });

    res.json({
      data: customers,
      total: customers.length,
    });
  } catch (error) {
    next(error);
  }
}

export async function createCustomer(req, res, next) {
  try {
    const customer = await Customer.create({
      customerCode: createCode("CUS"),
      ...req.body,
    });

    res.status(201).json(customer);
  } catch (error) {
    next(error);
  }
}

export async function updateCustomer(req, res, next) {
  try {
    const customer = await Customer.findById(req.params.id);

    if (!customer) {
      const error = new Error("Customer not found.");
      error.statusCode = 404;
      throw error;
    }

    Object.assign(customer, req.body);
    await customer.save();

    res.json(customer);
  } catch (error) {
    next(error);
  }
}

export async function getCustomerPortal(req, res, next) {
  try {
    const customer = await Customer.findById(req.params.id);

    if (!customer) {
      const error = new Error("Customer not found.");
      error.statusCode = 404;
      throw error;
    }

    const [orders, notifications] = await Promise.all([
      Order.find({ customer: customer._id })
        .populate("route", "routeCode driverName zone status")
        .sort({ createdAt: -1 }),
      Notification.find({ customer: customer._id }).sort({ createdAt: -1 }).limit(12),
    ]);

    res.json({
      customer,
      orders,
      notifications,
    });
  } catch (error) {
    next(error);
  }
}
