import { Router, type IRouter } from "express";
import healthRouter from "./health.js";
import authRouter from "./auth.js";
import predictionsRouter from "./predictions.js";
import appliancesRouter from "./appliances.js";
import eventsRouter from "./events.js";
import analyticsRouter from "./analytics.js";
import adminRouter from "./admin.js";
import notificationsRouter from "./notifications.js";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(predictionsRouter);
router.use(appliancesRouter);
router.use(eventsRouter);
router.use(analyticsRouter);
router.use(adminRouter);
router.use(notificationsRouter);

export default router;
