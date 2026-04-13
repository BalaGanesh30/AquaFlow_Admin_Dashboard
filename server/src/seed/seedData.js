import { Customer } from "../models/Customer.js";
import { DeliveryLog } from "../models/DeliveryLog.js";
import { InventoryItem } from "../models/InventoryItem.js";
import { Notification } from "../models/Notification.js";
import { Order } from "../models/Order.js";
import { Payment } from "../models/Payment.js";
import { Route } from "../models/Route.js";
import { refreshAllLedgers } from "../utils/ledger.js";

function hoursFromNow(hours) {
  return new Date(Date.now() + hours * 60 * 60 * 1000);
}

function daysFromNow(days, hour = 9) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(hour, 0, 0, 0);
  return date;
}

export async function seedDatabase({ reset = false } = {}) {
  const existingCustomers = await Customer.countDocuments();

  if (!reset && existingCustomers > 0) {
    return;
  }

  if (reset) {
    await Promise.all([
      Notification.deleteMany({}),
      DeliveryLog.deleteMany({}),
      Payment.deleteMany({}),
      Order.deleteMany({}),
      Route.deleteMany({}),
      Customer.deleteMany({}),
      InventoryItem.deleteMany({}),
    ]);
  }

  const customers = await Customer.insertMany([
    {
      customerCode: "CUS-1001",
      name: "GreenLeaf Apartments",
      phone: "9876543210",
      email: "manager@greenleaf.in",
      address: "12 Lake View Road, Indiranagar",
      area: "Indiranagar",
      location: { lat: 12.9784, lng: 77.6408 },
      canPlan: "daily",
      notes: "Morning drop before 9:30 AM",
    },
    {
      customerCode: "CUS-1002",
      name: "Sunrise Bistro",
      phone: "9988776655",
      email: "ops@sunrisebistro.in",
      address: "44 Whitefield Main Road",
      area: "Whitefield",
      location: { lat: 12.9698, lng: 77.7499 },
      canPlan: "daily",
    },
    {
      customerCode: "CUS-1003",
      name: "Lakshmi Residency",
      phone: "9123456780",
      email: "frontdesk@lakshmirestays.in",
      address: "8 5th Block, Koramangala",
      area: "Koramangala",
      location: { lat: 12.9352, lng: 77.6245 },
      canPlan: "alternate",
    },
    {
      customerCode: "CUS-1004",
      name: "Nova Health Clinic",
      phone: "9345678901",
      email: "admin@novahealth.in",
      address: "21 Sector 2, HSR Layout",
      area: "HSR Layout",
      location: { lat: 12.9116, lng: 77.6474 },
      canPlan: "weekly",
    },
    {
      customerCode: "CUS-1005",
      name: "The Workshop Co",
      phone: "9765432109",
      email: "facilities@workshopco.in",
      address: "91 MG Road Business Hub",
      area: "MG Road",
      location: { lat: 12.9756, lng: 77.6066 },
      canPlan: "alternate",
    },
    {
      customerCode: "CUS-1006",
      name: "Aster Montessori",
      phone: "9456123780",
      email: "support@astermontessori.in",
      address: "17 Residency Cross Road",
      area: "Richmond Town",
      location: { lat: 12.9647, lng: 77.6037 },
      canPlan: "weekly",
    },
  ]);

  await InventoryItem.insertMany([
    {
      itemCode: "INV-1001",
      name: "20L Filled Water Cans",
      category: "water_can",
      unit: "cans",
      currentStock: 68,
      reorderLevel: 80,
      maxCapacity: 200,
      supplierName: "Blue Springs Plant",
      lastRestockedAt: daysFromNow(-1, 7),
      notes: "Primary dispatch stock",
    },
    {
      itemCode: "INV-1002",
      name: "Safety Seals",
      category: "seal",
      unit: "pcs",
      currentStock: 510,
      reorderLevel: 150,
      maxCapacity: 800,
      supplierName: "Packwell Supplies",
      lastRestockedAt: daysFromNow(-2, 10),
    },
    {
      itemCode: "INV-1003",
      name: "Bottle Caps",
      category: "cap",
      unit: "pcs",
      currentStock: 490,
      reorderLevel: 140,
      maxCapacity: 800,
      supplierName: "Packwell Supplies",
      lastRestockedAt: daysFromNow(-4, 11),
    },
    {
      itemCode: "INV-1004",
      name: "Sanitizing Liquid",
      category: "cleaning",
      unit: "litres",
      currentStock: 12,
      reorderLevel: 20,
      maxCapacity: 60,
      supplierName: "CleanChem",
      lastRestockedAt: daysFromNow(-5, 15),
    },
  ]);

  const routes = await Route.insertMany([
    {
      routeCode: "RTE-2001",
      driverName: "Arun Prakash",
      driverPhone: "9000011111",
      vehicleNumber: "KA-03-MH-4211",
      zone: "East Loop",
      status: "in_progress",
      scheduledFor: daysFromNow(0, 8),
      stops: [],
    },
    {
      routeCode: "RTE-2002",
      driverName: "Meena Das",
      driverPhone: "9000022222",
      vehicleNumber: "KA-05-TX-8842",
      zone: "Central Circuit",
      status: "scheduled",
      scheduledFor: daysFromNow(0, 10),
      stops: [],
    },
    {
      routeCode: "RTE-2003",
      driverName: "Rakesh Kumar",
      driverPhone: "9000033333",
      vehicleNumber: "KA-01-QA-1904",
      zone: "South Return",
      status: "completed",
      scheduledFor: daysFromNow(-1, 8),
      stops: [],
    },
  ]);

  const orders = await Order.insertMany([
    {
      orderCode: "ORD-3001",
      customer: customers[0]._id,
      route: routes[2]._id,
      canSize: "20L",
      quantity: 10,
      pricePerCan: 90,
      totalAmount: 900,
      status: "delivered",
      paymentStatus: "partial",
      source: "phone",
      deliveryAddress: customers[0].address,
      timeSlot: "08:00 AM - 10:00 AM",
      paymentMethod: "upi",
      scheduledFor: daysFromNow(-1, 8),
      deliveredAt: daysFromNow(-1, 9),
      trackingEvents: [
        { status: "pending", note: "Order received", createdAt: daysFromNow(-1, 7) },
        { status: "out_for_delivery", note: "Driver on the way", createdAt: daysFromNow(-1, 8) },
        { status: "delivered", note: "Delivered successfully", createdAt: daysFromNow(-1, 9) },
      ],
      notes: "Gate pass collected",
    },
    {
      orderCode: "ORD-3002",
      customer: customers[1]._id,
      route: routes[0]._id,
      canSize: "20L",
      quantity: 12,
      pricePerCan: 90,
      totalAmount: 1080,
      status: "out_for_delivery",
      paymentStatus: "pending",
      source: "whatsapp",
      deliveryAddress: customers[1].address,
      timeSlot: "09:00 AM - 11:00 AM",
      paymentMethod: "cash",
      scheduledFor: daysFromNow(0, 8),
      trackingEvents: [
        { status: "pending", note: "Order received", createdAt: daysFromNow(0, 7) },
        { status: "packed", note: "Preparing cans", createdAt: daysFromNow(0, 7) },
        { status: "out_for_delivery", note: "Driver on the way", createdAt: daysFromNow(0, 8) },
      ],
    },
    {
      orderCode: "ORD-3003",
      customer: customers[2]._id,
      route: routes[0]._id,
      canSize: "20L",
      quantity: 8,
      pricePerCan: 90,
      totalAmount: 720,
      status: "delivered",
      paymentStatus: "paid",
      source: "app",
      deliveryAddress: customers[2].address,
      timeSlot: "09:00 AM - 11:00 AM",
      paymentMethod: "bank_transfer",
      scheduledFor: daysFromNow(0, 8),
      deliveredAt: hoursFromNow(-2),
      trackingEvents: [
        { status: "pending", note: "Order received", createdAt: daysFromNow(0, 7) },
        { status: "out_for_delivery", note: "Driver on the way", createdAt: daysFromNow(0, 8) },
        { status: "delivered", note: "Delivered successfully", createdAt: hoursFromNow(-2) },
      ],
    },
    {
      orderCode: "ORD-3004",
      customer: customers[3]._id,
      route: routes[1]._id,
      canSize: "10L",
      quantity: 6,
      pricePerCan: 90,
      totalAmount: 540,
      status: "pending",
      paymentStatus: "pending",
      source: "portal",
      deliveryAddress: customers[3].address,
      timeSlot: "11:00 AM - 01:00 PM",
      paymentMethod: "upi",
      scheduledFor: daysFromNow(0, 10),
      trackingEvents: [
        { status: "pending", note: "Order placed through customer portal", createdAt: daysFromNow(0, 8) },
      ],
    },
    {
      orderCode: "ORD-3005",
      customer: customers[4]._id,
      route: routes[1]._id,
      canSize: "25L",
      quantity: 15,
      pricePerCan: 90,
      totalAmount: 1350,
      status: "packed",
      paymentStatus: "pending",
      source: "walkin",
      deliveryAddress: customers[4].address,
      timeSlot: "11:00 AM - 01:00 PM",
      paymentMethod: "card",
      scheduledFor: daysFromNow(0, 10),
      trackingEvents: [
        { status: "pending", note: "Order received", createdAt: daysFromNow(0, 8) },
        { status: "packed", note: "Preparing cans", createdAt: daysFromNow(0, 9) },
      ],
    },
    {
      orderCode: "ORD-3006",
      customer: customers[5]._id,
      route: routes[2]._id,
      canSize: "20L",
      quantity: 7,
      pricePerCan: 90,
      totalAmount: 630,
      status: "delivered",
      paymentStatus: "paid",
      source: "app",
      deliveryAddress: customers[5].address,
      timeSlot: "08:00 AM - 10:00 AM",
      paymentMethod: "cash",
      scheduledFor: daysFromNow(-1, 8),
      deliveredAt: daysFromNow(-1, 10),
      trackingEvents: [
        { status: "pending", note: "Order received", createdAt: daysFromNow(-1, 7) },
        { status: "out_for_delivery", note: "Driver on the way", createdAt: daysFromNow(-1, 8) },
        { status: "delivered", note: "Delivered successfully", createdAt: daysFromNow(-1, 10) },
      ],
    },
    {
      orderCode: "ORD-3007",
      customer: customers[0]._id,
      canSize: "20L",
      quantity: 5,
      pricePerCan: 90,
      totalAmount: 450,
      status: "pending",
      paymentStatus: "pending",
      source: "portal",
      deliveryAddress: customers[0].address,
      timeSlot: "12:00 PM - 02:00 PM",
      paymentMethod: "upi",
      scheduledFor: daysFromNow(1, 9),
      trackingEvents: [
        { status: "pending", note: "Order placed through customer portal", createdAt: daysFromNow(0, 18) },
      ],
      notes: "Reception stock refill",
    },
    {
      orderCode: "ORD-3008",
      customer: customers[1]._id,
      route: routes[0]._id,
      canSize: "20L",
      quantity: 9,
      pricePerCan: 90,
      totalAmount: 810,
      status: "out_for_delivery",
      paymentStatus: "pending",
      source: "phone",
      deliveryAddress: customers[1].address,
      timeSlot: "09:00 AM - 11:00 AM",
      paymentMethod: "cash",
      scheduledFor: daysFromNow(0, 8),
      trackingEvents: [
        { status: "pending", note: "Order received", createdAt: daysFromNow(0, 7) },
        { status: "packed", note: "Preparing cans", createdAt: daysFromNow(0, 7) },
        { status: "out_for_delivery", note: "Driver on the way", createdAt: daysFromNow(0, 8) },
      ],
    },
  ]);

  routes[0].stops = [
    {
      customer: customers[1]._id,
      order: orders[1]._id,
      sequence: 1,
      eta: "09:10 AM",
      status: "in_progress",
      deliveredCans: 0,
    },
    {
      customer: customers[2]._id,
      order: orders[2]._id,
      sequence: 2,
      eta: "09:40 AM",
      status: "completed",
      deliveredCans: 8,
      completedAt: hoursFromNow(-2),
    },
    {
      customer: customers[1]._id,
      order: orders[7]._id,
      sequence: 3,
      eta: "10:15 AM",
      status: "pending",
      deliveredCans: 0,
    },
  ];

  routes[1].stops = [
    {
      customer: customers[3]._id,
      order: orders[3]._id,
      sequence: 1,
      eta: "11:00 AM",
      status: "pending",
      deliveredCans: 0,
    },
    {
      customer: customers[4]._id,
      order: orders[4]._id,
      sequence: 2,
      eta: "11:30 AM",
      status: "pending",
      deliveredCans: 0,
    },
    {
      customer: customers[0]._id,
      order: orders[6]._id,
      sequence: 3,
      eta: "12:10 PM",
      status: "pending",
      deliveredCans: 0,
    },
  ];

  routes[2].stops = [
    {
      customer: customers[0]._id,
      order: orders[0]._id,
      sequence: 1,
      eta: "08:40 AM",
      status: "completed",
      deliveredCans: 10,
      completedAt: daysFromNow(-1, 9),
    },
    {
      customer: customers[5]._id,
      order: orders[5]._id,
      sequence: 2,
      eta: "09:20 AM",
      status: "completed",
      deliveredCans: 7,
      completedAt: daysFromNow(-1, 10),
    },
  ];

  await Promise.all(routes.map((route) => route.save()));

  await Payment.insertMany([
    {
      paymentCode: "PAY-4001",
      customer: customers[0]._id,
      order: orders[0]._id,
      amount: 500,
      method: "upi",
      status: "completed",
      transactionId: "UPI-AQUA-5001",
      paidAt: daysFromNow(-1, 18),
    },
    {
      paymentCode: "PAY-4002",
      customer: customers[2]._id,
      order: orders[2]._id,
      amount: 720,
      method: "bank_transfer",
      status: "completed",
      transactionId: "BNK-AQUA-5002",
      paidAt: hoursFromNow(-1),
    },
    {
      paymentCode: "PAY-4003",
      customer: customers[5]._id,
      order: orders[5]._id,
      amount: 630,
      method: "cash",
      status: "completed",
      transactionId: "CASH-AQUA-5003",
      paidAt: daysFromNow(-1, 17),
    },
    {
      paymentCode: "PAY-4004",
      customer: customers[1]._id,
      order: orders[1]._id,
      amount: 300,
      method: "upi",
      status: "pending",
      transactionId: "UPI-AQUA-5004",
      paidAt: hoursFromNow(3),
    },
    {
      paymentCode: "PAY-4005",
      customer: customers[4]._id,
      amount: 450,
      method: "card",
      status: "completed",
      transactionId: "CRD-AQUA-5005",
      paidAt: daysFromNow(-3, 16),
      notes: "Advance on monthly supply",
    },
  ]);

  await DeliveryLog.insertMany([
    {
      route: routes[2]._id,
      stopId: String(routes[2].stops[0]._id),
      order: orders[0]._id,
      customer: customers[0]._id,
      driverName: routes[2].driverName,
      address: customers[0].address,
      canCount: 10,
      collectedAmount: 500,
      paymentMethod: "upi",
      notes: "Partial payment collected on site",
      deliveredAt: daysFromNow(-1, 9),
    },
    {
      route: routes[2]._id,
      stopId: String(routes[2].stops[1]._id),
      order: orders[5]._id,
      customer: customers[5]._id,
      driverName: routes[2].driverName,
      address: customers[5].address,
      canCount: 7,
      collectedAmount: 630,
      paymentMethod: "cash",
      notes: "Cash settled with school office",
      deliveredAt: daysFromNow(-1, 10),
    },
    {
      route: routes[0]._id,
      stopId: String(routes[0].stops[1]._id),
      order: orders[2]._id,
      customer: customers[2]._id,
      driverName: routes[0].driverName,
      address: customers[2].address,
      canCount: 8,
      collectedAmount: 0,
      paymentMethod: "none",
      notes: "Customer had prepaid online",
      deliveredAt: hoursFromNow(-2),
    },
  ]);

  await Notification.insertMany([
    {
      customer: customers[3]._id,
      order: orders[3]._id,
      channel: "whatsapp",
      template: "order_created",
      recipient: customers[3].phone,
      message: "AquaFlow order ORD-3004 confirmed for your HSR Layout address.",
      status: "simulated",
      sentAt: daysFromNow(0, 8),
    },
    {
      customer: customers[3]._id,
      order: orders[3]._id,
      channel: "sms",
      template: "order_created",
      recipient: customers[3].phone,
      message: "AquaFlow: ORD-3004 is booked for 11:00 AM - 01:00 PM.",
      status: "simulated",
      sentAt: daysFromNow(0, 8),
    },
    {
      customer: customers[2]._id,
      order: orders[2]._id,
      channel: "whatsapp",
      template: "delivery_completed",
      recipient: customers[2].phone,
      message: "AquaFlow delivery completed for ORD-3003. Thank you.",
      status: "simulated",
      sentAt: hoursFromNow(-2),
    },
    {
      customer: customers[0]._id,
      order: orders[6]._id,
      channel: "sms",
      template: "order_created",
      recipient: customers[0].phone,
      message: "AquaFlow: ORD-3007 has been added to your upcoming orders.",
      status: "simulated",
      sentAt: daysFromNow(0, 18),
    },
  ]);

  await refreshAllLedgers();
}
