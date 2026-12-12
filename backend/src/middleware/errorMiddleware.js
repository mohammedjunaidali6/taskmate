import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

export const errorMiddleware = (error, req, res, next) => {
  if (res.headersSent) return next(error);

  let statusCode = error.statusCode || 500;
  let code = error.code || 'INTERNAL_SERVER_ERROR';
  let message = statusCode >= 500 ? 'An unexpected error occurred' : error.message;
  let details;

  if (error.code === '23505') {
    statusCode = 409;
    code = 'RESOURCE_ALREADY_EXISTS';
    message = 'A record with these details already exists';
  }

  if (error.details) details = error.details;
  if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
    statusCode = 401;
    code = 'INVALID_TOKEN';
    message = 'Invalid or expired token';
  }

  if (env.nodeEnv !== 'production' && statusCode >= 500) {
    console.error(error);
  }

  res.status(statusCode).json({
    success: false,
    error: {
      code,
      message,
      ...(details ? { details } : {}),
      ...(env.nodeEnv !== 'production' && statusCode >= 500 ? { debugMessage: error.message } : {})
    }
  });
};
