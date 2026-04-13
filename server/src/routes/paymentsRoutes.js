import { Router } from "express";
import { createPayment, listPayments } from "../controllers/paymentsController.js";

const router = Router();

router.get("/", listPayments);
router.post("/", createPayment);

export default router;
