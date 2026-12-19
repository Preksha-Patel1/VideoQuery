"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const zod_1 = require("zod");
const errorHandler = (err, req, res, next) => {
    console.error("Error:", err);
    if (err instanceof zod_1.ZodError) {
        res.status(400).json({
            success: false,
            message: "Validation failed",
            errors: err.issues.map((issue) => ({
                field: issue.path.join("."),
                message: issue.message
            }))
        });
        return;
    }
    if (err.expose && err.statusCode) {
        res.status(err.statusCode).json({
            success: false,
            message: err.message
        });
        return;
    }
    res.status(500).json({
        success: false,
        message: "Internal server error"
    });
};
exports.default = errorHandler;
//# sourceMappingURL=errorHandler.js.map