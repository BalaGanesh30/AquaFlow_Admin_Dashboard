import { InventoryItem } from "../models/InventoryItem.js";
import { createCode } from "../utils/codes.js";

export async function listInventory(req, res, next) {
  try {
    const { category, alertOnly, search } = req.query;
    const filter = {};

    if (category && category !== "all") {
      filter.category = category;
    }

    if (search) {
      const regex = new RegExp(search, "i");
      filter.$or = [{ name: regex }, { itemCode: regex }, { supplierName: regex }];
    }

    if (alertOnly === "true") {
      filter.$expr = { $lte: ["$currentStock", "$reorderLevel"] };
    }

    const items = await InventoryItem.find(filter).sort({ currentStock: 1 });

    res.json({
      data: items.map((item) => ({
        ...item.toObject(),
        isLowStock: item.currentStock <= item.reorderLevel,
      })),
      total: items.length,
    });
  } catch (error) {
    next(error);
  }
}

export async function createInventoryItem(req, res, next) {
  try {
    const item = await InventoryItem.create({
      itemCode: createCode("INV"),
      ...req.body,
      currentStock: Number(req.body.currentStock),
      reorderLevel: Number(req.body.reorderLevel),
      maxCapacity: Number(req.body.maxCapacity || 0),
      lastRestockedAt: req.body.lastRestockedAt || new Date(),
    });

    res.status(201).json(item);
  } catch (error) {
    next(error);
  }
}

export async function updateInventoryItem(req, res, next) {
  try {
    const item = await InventoryItem.findById(req.params.id);

    if (!item) {
      const error = new Error("Inventory item not found.");
      error.statusCode = 404;
      throw error;
    }

    Object.assign(item, req.body);
    await item.save();

    res.json(item);
  } catch (error) {
    next(error);
  }
}

export async function restockInventoryItem(req, res, next) {
  try {
    const item = await InventoryItem.findById(req.params.id);

    if (!item) {
      const error = new Error("Inventory item not found.");
      error.statusCode = 404;
      throw error;
    }

    const quantity = Number(req.body.quantity);
    item.currentStock += quantity;
    item.lastRestockedAt = new Date();
    await item.save();

    res.json(item);
  } catch (error) {
    next(error);
  }
}

