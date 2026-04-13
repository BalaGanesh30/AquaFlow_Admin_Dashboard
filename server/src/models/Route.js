import mongoose from "mongoose";

const routeStopSchema = new mongoose.Schema(
  {
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Customer",
      required: true,
    },
    order: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order",
    },
    sequence: {
      type: Number,
      required: true,
      min: 1,
    },
    eta: {
      type: String,
      trim: true,
    },
    status: {
      type: String,
      enum: ["pending", "in_progress", "completed", "skipped"],
      default: "pending",
    },
    deliveredCans: {
      type: Number,
      default: 0,
    },
    completedAt: Date,
  },
  {
    _id: true,
  }
);

const routeSchema = new mongoose.Schema(
  {
    routeCode: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    driverName: {
      type: String,
      required: true,
      trim: true,
    },
    driverPhone: {
      type: String,
      trim: true,
    },
    vehicleNumber: {
      type: String,
      required: true,
      trim: true,
    },
    zone: {
      type: String,
      required: true,
      trim: true,
    },
    status: {
      type: String,
      enum: ["scheduled", "in_progress", "completed"],
      default: "scheduled",
    },
    scheduledFor: {
      type: Date,
      required: true,
    },
    stops: [routeStopSchema],
  },
  {
    timestamps: true,
  }
);

export const Route = mongoose.model("Route", routeSchema);

