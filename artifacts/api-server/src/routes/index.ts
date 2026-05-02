import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import attendancesRouter from "./attendances";
import adminRouter from "./admin";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(attendancesRouter);
router.use(adminRouter);

export default router;
