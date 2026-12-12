import { AppError } from '../utils/AppError.js';

export const notFoundMiddleware = (req, res, next) => {
  next(new AppError(`Route ${req.method} ${req.originalUrl} not found`, 404, 'NOT_FOUND'));
};
