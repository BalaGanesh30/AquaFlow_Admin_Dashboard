import { Router } from "express";
import {
  createCustomer,
  getCustomerPortal,
  listCustomers,
  updateCustomer,
} from "../controllers/customersController.js";

const router = Router();

router.get("/", listCustomers);
router.get("/:id/portal", getCustomerPortal);
router.post("/", createCustomer);
router.patch("/:id", updateCustomer);

export default router;
