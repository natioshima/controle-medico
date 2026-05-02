import { Router, type IRouter } from "express";
import healthRouter from "./health";
import attendancesRouter from "./attendances";

const router: IRouter = Router();

router.use(healthRouter);
router.use(attendancesRouter);

export default router;
