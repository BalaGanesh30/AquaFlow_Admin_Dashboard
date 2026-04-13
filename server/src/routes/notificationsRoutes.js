import { Router } from "express";
import { listNotifications } from "../controllers/notificationsController.js";

const router = Router();

router.get("/", listNotifications);

export default router;
