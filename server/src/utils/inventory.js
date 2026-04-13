import { InventoryItem } from "../models/InventoryItem.js";

export async function syncCanStockForOrder(previousStatus, nextStatus, quantity) {
  const wasDelivered = previousStatus === "delivered";
  const isDelivered = nextStatus === "delivered";

  if (wasDelivered === isDelivered) {
    return null;
  }

  const mainCanStock = await InventoryItem.findOne({ category: "water_can" }).sort({
    currentStock: -1,
  });

  if (!mainCanStock) {
    return null;
  }

  if (isDelivered && mainCanStock.currentStock < quantity) {
    const error = new Error("Not enough can stock available to mark this order as delivered.");
    error.statusCode = 400;
    throw error;
  }

  mainCanStock.currentStock += isDelivered ? -quantity : quantity;
  await mainCanStock.save();
  return mainCanStock;
}

