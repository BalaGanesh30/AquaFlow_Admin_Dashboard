import { Router } from "express";
import {
  createRoute,
  listRoutes,
  updateRouteStatus,
  updateRouteStop,
} from "../controllers/routesController.js";

const router = Router();

router.get("/", listRoutes);
router.post("/", createRoute);
router.patch("/:id/status", updateRouteStatus);
router.patch("/:routeId/stops/:stopId", updateRouteStop);

export default router;
