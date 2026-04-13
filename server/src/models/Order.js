import mongoose from "mongoose";

const trackingEventSchema = new mongoose.Schema(
  {
    status: {
      type: String,
      required: true,
      trim: true,
    },
    note: {
      type: String,
      trim: true,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    _id: false,
  }
);

const orderSchema = new mongoose.Schema(
  {
    orderCode: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Customer",
      required: true,
    },
    route: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Route",
    },
    canSize: {
      type: String,
      enum: ["10L", "20L", "25L"],
      default: "20L",
    },
    quantity: {
      type: Number,
      required: true,
      min: 1,
    },
    pricePerCan: {
      type: Number,
      required: true,
      min: 0,
    },
    totalAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    status: {
      type: String,
      enum: ["pending", "packed", "out_for_delivery", "delivered", "cancelled"],
      default: "pending",
    },
    paymentStatus: {
      type: String,
      enum: ["pending", "partial", "paid"],
      default: "pending",
    },
    source: {
      type: String,
      enum: ["phone", "app", "whatsapp", "walkin", "portal"],
      default: "phone",
    },
    deliveryAddress: {
      type: String,
      required: true,
      trim: true,
    },
    timeSlot: {
      type: String,
      trim: true,
    },
    paymentMethod: {
      type: String,
      enum: ["cash", "upi", "bank_transfer", "card"],
      default: "cash",
    },
    scheduledFor: {
      type: Date,
      required: true,
    },
    deliveredAt: Date,
    trackingEvents: [trackingEventSchema],
    notes: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

export const Order = mongoose.model("Order", orderSchema);
