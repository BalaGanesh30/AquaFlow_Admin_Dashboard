import { Router } from "express";
import { deliverRouteStop, getDriverOverview } from "../controllers/driverController.js";

const router = Router();

router.get("/overview", getDriverOverview);
router.post("/routes/:routeId/stops/:stopId/deliver", deliverRouteStop);

export default router;

