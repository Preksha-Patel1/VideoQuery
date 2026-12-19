import express from "express";
import cors from "cors";

import videoRoutes from "./routes/video.routes.js";
import requestLogger from "./middleware/requestLogger.js";
import errorHandler from "./middleware/errorHandler.js";
import genaiRoutes from "./routes/genai.routes.js";
const app = express();

app.use(cors());
app.use(express.json());

// Log incoming requests
app.use(requestLogger);

// API routes
app.use("/api/videos", videoRoutes);
app.use("/api/genai", genaiRoutes);

// Centralized error handler — keep this last
app.use(errorHandler);

export default app;