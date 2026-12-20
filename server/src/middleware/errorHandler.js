export class HttpError extends Error {
    constructor(status, message, details) {
        super(message);
        this.status = status;
        this.details = details;
    }
}

export function errorHandler(err, _req, res, _next) {
    if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
        return res.status(400).json({
            error: { message: 'Invalid JSON request body' },
        });
    }

    if (err?.code === 'P2002') {
        return res.status(409).json({
            error: { message: 'A record with the same unique values already exists' },
        });
    }

    if (err?.code === 'P2025') {
        return res.status(404).json({
            error: { message: 'Requested record was not found' },
        });
    }

    const status = err.status || 500;
    const message = status >= 500 ? 'Internal server error' : err.message;

    if (status >= 500) {
        console.error(err);
    }

    return res.status(status).json({
        error: {
            message,
            ...(err.details ? { details: err.details } : {}),
        },
    });
}