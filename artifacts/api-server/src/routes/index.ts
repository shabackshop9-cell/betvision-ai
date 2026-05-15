import { Router, type IRouter } from "express";
import healthRouter from "./health";
import matchesRouter from "./matches";
import predictionsRouter from "./predictions";
import marketOddsRouter from "./market-odds";
import betsRouter from "./bets";
import dashboardRouter from "./dashboard";
import dailyPnlRouter from "./daily-pnl";

const router: IRouter = Router();

router.use(healthRouter);
router.use(matchesRouter);
router.use(marketOddsRouter);
router.use(predictionsRouter);
router.use(betsRouter);
router.use(dashboardRouter);
router.use(dailyPnlRouter);

export default router;
