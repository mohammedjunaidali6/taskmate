import { pool } from '../config/database.js';

const taskFields = 'id, user_id, title, description, priority, status, due_at, created_at, updated_at';

export const taskRepository = {
  async listByUser(userId, filters) {
    const values = [userId];
    const conditions = ['user_id = $1'];
    const addValue = (value) => {
      values.push(value);
      return `$${values.length}`;
    };

    if (filters.status) conditions.push(`status = ${addValue(filters.status)}`);
    if (filters.priority) conditions.push(`priority = ${addValue(filters.priority)}`);
    if (filters.q) {
      const searchParameter = addValue(`%${filters.q}%`);
      conditions.push(`(title ILIKE ${searchParameter} OR description ILIKE ${searchParameter})`);
    }

    const whereClause = conditions.join(' AND ');
    const countResult = await pool.query(
      `SELECT COUNT(*)::int AS total FROM tasks WHERE ${whereClause}`,
      values
    );

    const limitIndex = values.length + 1;
    const offsetIndex = values.length + 2;
    const pageValues = [...values, filters.limit, (filters.page - 1) * filters.limit];
    const result = await pool.query(
      `SELECT ${taskFields} FROM tasks
       WHERE ${whereClause}
       ORDER BY due_at ASC NULLS LAST, created_at DESC
       LIMIT $${limitIndex} OFFSET $${offsetIndex}`,
      pageValues
    );

    const total = countResult.rows[0].total;
    return {
      items: result.rows,
      pagination: {
        page: filters.page,
        limit: filters.limit,
        total,
        totalPages: Math.ceil(total / filters.limit)
      }
    };
  },

  async create(userId, task) {
    const result = await pool.query(
      `INSERT INTO tasks (user_id, title, description, priority, due_at)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING ${taskFields}`,
      [userId, task.title, task.description, task.priority, task.dueAt]
    );
    return result.rows[0];
  },

  async findById(userId, taskId) {
    const result = await pool.query(
      `SELECT ${taskFields} FROM tasks WHERE id = $1 AND user_id = $2 LIMIT 1`,
      [taskId, userId]
    );
    return result.rows[0] || null;
  },

  async update(userId, taskId, updates) {
    const columnMap = {
      title: 'title',
      description: 'description',
      priority: 'priority',
      status: 'status',
      dueAt: 'due_at'
    };
    const values = [];
    const assignments = Object.entries(updates).map(([key, value]) => {
      values.push(value);
      return `${columnMap[key]} = $${values.length}`;
    });

    values.push(taskId, userId);
    const result = await pool.query(
      `UPDATE tasks SET ${assignments.join(', ')}, updated_at = NOW()
       WHERE id = $${values.length - 1} AND user_id = $${values.length}
       RETURNING ${taskFields}`,
      values
    );
    return result.rows[0] || null;
  },

  async delete(userId, taskId) {
    const result = await pool.query(
      'DELETE FROM tasks WHERE id = $1 AND user_id = $2 RETURNING id',
      [taskId, userId]
    );
    return result.rowCount > 0;
  },

  async getSummary(userId) {
    const result = await pool.query(
      `SELECT
         COUNT(*)::int AS total,
         COUNT(*) FILTER (WHERE status = 'pending')::int AS pending,
         COUNT(*) FILTER (WHERE status = 'in_progress')::int AS in_progress,
         COUNT(*) FILTER (WHERE status = 'completed')::int AS completed
       FROM tasks WHERE user_id = $1`,
      [userId]
    );
    return result.rows[0];
  }
};
