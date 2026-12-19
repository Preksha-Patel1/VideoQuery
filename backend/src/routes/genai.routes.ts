import { Router } from "express";
import { askVideoQuestion } from "../controllers/genai.controller.js";
import validateRequest from "../middleware/validateRequest.js";
import { askVideoSchema } from "./video.routes.js";

const router = Router();

router.post("/ask", validateRequest(askVideoSchema), askVideoQuestion);

export default router;