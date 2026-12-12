import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';
import { userRepository } from '../repositories/userRepository.js';

export const requireAuth = async (req, res, next) => {
  try {
    const authorization = req.headers.authorization;

    if (!authorization?.startsWith('Bearer ')) {
      throw new AppError('Authentication required', 401, 'UNAUTHENTICATED');
    }

    const token = authorization.slice(7).trim();
    if (!token) {
      throw new AppError('Authentication required', 401, 'UNAUTHENTICATED');
    }

    const payload = jwt.verify(token, env.jwtSecret, { algorithms: ['HS256'] });
    const user = await userRepository.findPublicById(payload.sub);

    if (!user) {
      throw new AppError('Account no longer exists', 401, 'UNAUTHENTICATED');
    }

    req.user = user;
    next();
  } catch (error) {
    if (error instanceof AppError) return next(error);
    return next(new AppError('Invalid or expired token', 401, 'INVALID_TOKEN'));
  }
};
