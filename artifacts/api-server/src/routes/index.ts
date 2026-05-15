import { Router, type IRouter } from "express";
import healthRouter from "./health";
import matchesRouter from "./matches";
import predictionsRouter from "./predictions";
import betsRouter from "./bets";
import dashboardRouter from "./dashboard";

const router: IRouter = Router();

router.use(healthRouter);
router.use(matchesRouter);
router.use(predictionsRouter);
router.use(betsRouter);
router.use(dashboardRouter);

export default router;
