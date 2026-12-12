import { userRepository } from '../repositories/userRepository.js';
import { AppError } from '../utils/AppError.js';
import { comparePassword, hashPassword } from '../utils/passwordUtils.js';
import { generateToken } from '../utils/generateToken.js';

export const authService = {
  async register({ name, email, password }) {
    const existingUser = await userRepository.findByEmail(email);
    if (existingUser) {
      throw new AppError('An account with this email already exists', 409, 'EMAIL_ALREADY_REGISTERED');
    }

    const passwordHash = await hashPassword(password);
    const user = await userRepository.create({ name, email, passwordHash });
    return { user, token: generateToken(user) };
  },

  async login({ email, password }) {
    const user = await userRepository.findByEmail(email);
    const passwordMatches = user ? await comparePassword(password, user.password_hash) : false;

    if (!passwordMatches) {
      throw new AppError('Email or password is incorrect', 401, 'INVALID_CREDENTIALS');
    }

    const { password_hash, ...publicUser } = user;
    return { user: publicUser, token: generateToken(publicUser) };
  }
};
