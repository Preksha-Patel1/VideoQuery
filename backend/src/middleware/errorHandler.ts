import {
    Request,
    Response,
    NextFunction
} from "express";

import { ZodError } from "zod";

interface HttpError extends Error {
    statusCode?: number;
    expose?: boolean;
}

const errorHandler = (
    err: HttpError,
    req: Request,
    res: Response,
    next: NextFunction
): void => {
    console.error("Error:", err);

    if (err instanceof ZodError) {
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

export default errorHandler;