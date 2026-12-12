import { pool } from '../config/database.js';

const publicFields = 'id, name, email, created_at, updated_at';

export const userRepository = {
  async create({ name, email, passwordHash }) {
    const result = await pool.query(
      `INSERT INTO users (name, email, password_hash)
       VALUES ($1, $2, $3)
       RETURNING ${publicFields}`,
      [name, email, passwordHash]
    );
    return result.rows[0];
  },

  async findByEmail(email) {
    const result = await pool.query(
      `SELECT ${publicFields}, password_hash FROM users WHERE email = $1 LIMIT 1`,
      [email]
    );
    return result.rows[0] || null;
  },

  async findPublicById(id) {
    const result = await pool.query(
      `SELECT ${publicFields} FROM users WHERE id = $1 LIMIT 1`,
      [id]
    );
    return result.rows[0] || null;
  }
};
