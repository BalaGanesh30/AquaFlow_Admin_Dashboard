import mongoose from "mongoose";

const inventoryItemSchema = new mongoose.Schema(
  {
    itemCode: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      enum: ["water_can", "seal", "cap", "cleaning", "other"],
      default: "water_can",
    },
    unit: {
      type: String,
      default: "pcs",
      trim: true,
    },
    currentStock: {
      type: Number,
      required: true,
      min: 0,
    },
    reorderLevel: {
      type: Number,
      required: true,
      min: 0,
    },
    maxCapacity: {
      type: Number,
      default: 0,
    },
    supplierName: {
      type: String,
      trim: true,
    },
    lastRestockedAt: Date,
    notes: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

export const InventoryItem = mongoose.model("InventoryItem", inventoryItemSchema);

