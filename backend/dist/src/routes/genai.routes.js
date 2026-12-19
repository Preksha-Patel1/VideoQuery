"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const genai_controller_js_1 = require("../controllers/genai.controller.js");
const validateRequest_js_1 = __importDefault(require("../middleware/validateRequest.js"));
const video_routes_js_1 = require("./video.routes.js");
const router = (0, express_1.Router)();
router.post("/ask", (0, validateRequest_js_1.default)(video_routes_js_1.askVideoSchema), genai_controller_js_1.askVideoQuestion);
exports.default = router;
//# sourceMappingURL=genai.routes.js.map