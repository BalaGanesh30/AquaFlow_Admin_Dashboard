import { Router } from "express";
import {
  createInventoryItem,
  listInventory,
  restockInventoryItem,
  updateInventoryItem,
} from "../controllers/inventoryController.js";

const router = Router();

router.get("/", listInventory);
router.post("/", createInventoryItem);
router.patch("/:id", updateInventoryItem);
router.post("/:id/restock", restockInventoryItem);

export default router;

