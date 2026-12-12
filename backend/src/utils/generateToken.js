import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

export const generateToken = (user) => jwt.sign(
  { email: user.email },
  env.jwtSecret,
  { subject: user.id, expiresIn: env.jwtExpiresIn, algorithm: 'HS256' }
);
