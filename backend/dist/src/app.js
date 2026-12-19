"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const video_routes_js_1 = __importDefault(require("./routes/video.routes.js"));
const requestLogger_js_1 = __importDefault(require("./middleware/requestLogger.js"));
const errorHandler_js_1 = __importDefault(require("./middleware/errorHandler.js"));
const genai_routes_js_1 = __importDefault(require("./routes/genai.routes.js"));
const app = (0, express_1.default)();
app.use((0, cors_1.default)());
app.use(express_1.default.json());
// Log incoming requests
app.use(requestLogger_js_1.default);
// API routes
app.use("/api/videos", video_routes_js_1.default);
app.use("/api/genai", genai_routes_js_1.default);
// Centralized error handler — keep this last
app.use(errorHandler_js_1.default);
exports.default = app;
//# sourceMappingURL=app.js.map