import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';

process.env.NODE_ENV = 'test';
process.env.PORT = '5001';
process.env.DATABASE_URL = 'postgresql://taskmate_test:taskmate_test@127.0.0.1:5432/taskmate_test';
process.env.DATABASE_SSL = 'false';
process.env.JWT_SECRET = 'taskmate-test-secret-with-more-than-32-characters';
process.env.JWT_EXPIRES_IN = '1h';
process.env.BCRYPT_ROUNDS = '10';
process.env.CORS_ORIGINS = '';

const [{ default: app }, { pool }, { userRepository }, { taskRepository }] = await Promise.all([
  import('../src/app.js'),
  import('../src/config/database.js'),
  import('../src/repositories/userRepository.js'),
  import('../src/repositories/taskRepository.js')
]);

let server;
let baseUrl;
let users;
let tasks;
let originalPoolQuery;
let originalUserRepository;
let originalTaskRepository;
let primaryToken;
let primaryUser;

const publicUser = (user) => {
  const { password_hash, ...result } = user;
  return result;
};

const send = async (path, options = {}) => {
  const headers = {};

  if (options.body !== undefined) headers['content-type'] = 'application/json';
  if (options.token) headers.authorization = `Bearer ${options.token}`;

  const response = await fetch(`${baseUrl}${path}`, {
    method: options.method || 'GET',
    headers,
    body: options.body === undefined ? undefined : JSON.stringify(options.body)
  });

  return {
    status: response.status,
    body: response.status === 204 ? null : await response.json()
  };
};

before(async () => {
  users = [];
  tasks = [];

  originalPoolQuery = pool.query;
  originalUserRepository = {
    findByEmail: userRepository.findByEmail,
    create: userRepository.create,
    findPublicById: userRepository.findPublicById
  };
  originalTaskRepository = {
    listByUser: taskRepository.listByUser,
    create: taskRepository.create,
    findById: taskRepository.findById,
    update: taskRepository.update,
    delete: taskRepository.delete,
    getSummary: taskRepository.getSummary
  };

  pool.query = async () => ({ rows: [{ result: 1 }] });

  userRepository.findByEmail = async (email) => users.find((user) => user.email === email) || null;
  userRepository.create = async ({ name, email, passwordHash }) => {
    const now = new Date().toISOString();
    const user = {
      id: `user-${users.length + 1}`,
      name,
      email,
      password_hash: passwordHash,
      created_at: now,
      updated_at: now
    };
    users.push(user);
    return publicUser(user);
  };
  userRepository.findPublicById = async (id) => {
    const user = users.find((item) => item.id === id);
    return user ? publicUser(user) : null;
  };

  taskRepository.listByUser = async (userId, filters) => {
    let items = tasks.filter((task) => task.user_id === userId);

    if (filters.status) items = items.filter((task) => task.status === filters.status);
    if (filters.priority) items = items.filter((task) => task.priority === filters.priority);
    if (filters.q) {
      const query = filters.q.toLowerCase();
      items = items.filter((task) =>
        task.title.toLowerCase().includes(query) || task.description.toLowerCase().includes(query)
      );
    }

    const total = items.length;
    const start = (filters.page - 1) * filters.limit;

    return {
      items: items.slice(start, start + filters.limit),
      pagination: {
        page: filters.page,
        limit: filters.limit,
        total,
        totalPages: Math.ceil(total / filters.limit)
      }
    };
  };

  taskRepository.create = async (userId, input) => {
    const now = new Date().toISOString();
    const task = {
      id: `task-${tasks.length + 1}`,
      user_id: userId,
      title: input.title,
      description: input.description,
      priority: input.priority,
      status: 'pending',
      due_at: input.dueAt,
      created_at: now,
      updated_at: now
    };
    tasks.push(task);
    return task;
  };

  taskRepository.findById = async (userId, taskId) =>
    tasks.find((task) => task.id === taskId && task.user_id === userId) || null;

  taskRepository.update = async (userId, taskId, updates) => {
    const task = tasks.find((item) => item.id === taskId && item.user_id === userId);
    if (!task) return null;

    for (const [key, value] of Object.entries(updates)) {
      task[key === 'dueAt' ? 'due_at' : key] = value;
    }

    task.updated_at = new Date().toISOString();
    return task;
  };

  taskRepository.delete = async (userId, taskId) => {
    const index = tasks.findIndex((task) => task.id === taskId && task.user_id === userId);
    if (index === -1) return false;
    tasks.splice(index, 1);
    return true;
  };

  taskRepository.getSummary = async (userId) => {
    const ownTasks = tasks.filter((task) => task.user_id === userId);
    return {
      total: ownTasks.length,
      pending: ownTasks.filter((task) => task.status === 'pending').length,
      in_progress: ownTasks.filter((task) => task.status === 'in_progress').length,
      completed: ownTasks.filter((task) => task.status === 'completed').length
    };
  };

  server = app.listen(0, '127.0.0.1');
  await new Promise((resolve, reject) => {
    server.once('listening', resolve);
    server.once('error', reject);
  });
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  if (server) {
    await new Promise((resolve, reject) => {
      server.close((error) => error ? reject(error) : resolve());
    });
  }

  if (originalPoolQuery) pool.query = originalPoolQuery;
  if (originalUserRepository) Object.assign(userRepository, originalUserRepository);
  if (originalTaskRepository) Object.assign(taskRepository, originalTaskRepository);
  await pool.end();
});

test('TaskMate API', async (t) => {
  await t.test('health endpoint reports API and database status', async () => {
    const response = await send('/api/v1/health');
    assert.equal(response.status, 200);
    assert.deepEqual(response.body, {
      success: true,
      data: { status: 'ok', database: 'connected' }
    });
  });

  await t.test('registration validates input and normalizes email', async () => {
    const invalid = await send('/api/v1/auth/register', {
      method: 'POST',
      body: { name: 'J', email: 'not-an-email', password: 'weak' }
    });

    assert.equal(invalid.status, 400);
    assert.equal(invalid.body.error.code, 'VALIDATION_ERROR');

    const response = await send('/api/v1/auth/register', {
      method: 'POST',
      body: {
        name: '  Junaid Ali  ',
        email: 'JUNAID@example.com',
        password: 'StrongPass123'
      }
    });

    assert.equal(response.status, 201);
    assert.equal(response.body.data.user.name, 'Junaid Ali');
    assert.equal(response.body.data.user.email, 'junaid@example.com');
    assert.equal(typeof response.body.data.token, 'string');
    assert.equal('password_hash' in response.body.data.user, false);
    primaryToken = response.body.data.token;
    primaryUser = response.body.data.user;
  });

  await t.test('registration rejects an already registered email', async () => {
    const response = await send('/api/v1/auth/register', {
      method: 'POST',
      body: {
        name: 'Another User',
        email: 'junaid@example.com',
        password: 'StrongPass123'
      }
    });

    assert.equal(response.status, 409);
    assert.equal(response.body.error.code, 'EMAIL_ALREADY_REGISTERED');
  });

  await t.test('login rejects an incorrect password', async () => {
    const response = await send('/api/v1/auth/login', {
      method: 'POST',
      body: { email: 'junaid@example.com', password: 'WrongPass123' }
    });

    assert.equal(response.status, 401);
    assert.equal(response.body.error.code, 'INVALID_CREDENTIALS');
  });

  await t.test('login returns a token and never returns the password hash', async () => {
    const response = await send('/api/v1/auth/login', {
      method: 'POST',
      body: { email: 'junaid@example.com', password: 'StrongPass123' }
    });

    assert.equal(response.status, 200);
    assert.equal(typeof response.body.data.token, 'string');
    assert.equal(response.body.data.user.email, 'junaid@example.com');
    assert.equal('password_hash' in response.body.data.user, false);
    primaryToken = response.body.data.token;
  });

  await t.test('protected profile endpoint rejects missing authentication', async () => {
    const response = await send('/api/v1/auth/me');
    assert.equal(response.status, 401);
    assert.equal(response.body.error.code, 'UNAUTHENTICATED');
  });

  await t.test('protected profile endpoint returns the authenticated user', async () => {
    const response = await send('/api/v1/auth/me', { token: primaryToken });
    assert.equal(response.status, 200);
    assert.equal(response.body.data.user.id, primaryUser.id);
    assert.equal(response.body.data.user.email, 'junaid@example.com');
    assert.equal('password_hash' in response.body.data.user, false);
  });

  await t.test('task endpoints reject unauthenticated requests', async () => {
    const response = await send('/api/v1/tasks');
    assert.equal(response.status, 401);
    assert.equal(response.body.error.code, 'UNAUTHENTICATED');
  });

  await t.test('task creation validates fields and applies defaults', async () => {
    const invalid = await send('/api/v1/tasks', {
      method: 'POST',
      token: primaryToken,
      body: { title: '  ' }
    });

    assert.equal(invalid.status, 400);
    assert.equal(invalid.body.error.code, 'VALIDATION_ERROR');

    const response = await send('/api/v1/tasks', {
      method: 'POST',
      token: primaryToken,
      body: { title: '  Prepare release  ' }
    });

    assert.equal(response.status, 201);
    assert.equal(response.body.data.task.title, 'Prepare release');
    assert.equal(response.body.data.task.priority, 'medium');
    assert.equal(response.body.data.task.status, 'pending');
  });

  await t.test('task listing supports search, filters and pagination', async () => {
    await send('/api/v1/tasks', {
      method: 'POST',
      token: primaryToken,
      body: { title: 'Review API tests', priority: 'high' }
    });

    const response = await send('/api/v1/tasks?priority=high&q=API&page=1&limit=10', {
      token: primaryToken
    });

    assert.equal(response.status, 200);
    assert.equal(response.body.data.items.length, 1);
    assert.equal(response.body.data.items[0].title, 'Review API tests');
    assert.equal(response.body.data.pagination.total, 1);
  });

  await t.test('task update changes only the requested task fields', async () => {
    const created = await send('/api/v1/tasks', {
      method: 'POST',
      token: primaryToken,
      body: { title: 'Finish tests' }
    });

    const taskId = created.body.data.task.id;
    const response = await send(`/api/v1/tasks/${taskId}`, {
      method: 'PATCH',
      token: primaryToken,
      body: { status: 'completed' }
    });

    assert.equal(response.status, 200);
    assert.equal(response.body.data.task.status, 'completed');
    assert.equal(response.body.data.task.title, 'Finish tests');
  });

  await t.test('task summary is scoped to the authenticated user', async () => {
    const response = await send('/api/v1/tasks/summary', { token: primaryToken });
    assert.equal(response.status, 200);
    assert.equal(response.body.data.summary.total, 3);
    assert.equal(response.body.data.summary.completed, 1);
  });

  await t.test('users cannot read or delete another user task', async () => {
    const secondUser = await send('/api/v1/auth/register', {
      method: 'POST',
      body: {
        name: 'Second User',
        email: 'second@example.com',
        password: 'AnotherPass123'
      }
    });

    const secondToken = secondUser.body.data.token;
    const secondTask = await send('/api/v1/tasks', {
      method: 'POST',
      token: secondToken,
      body: { title: 'Private task' }
    });

    const taskId = secondTask.body.data.task.id;
    const readResponse = await send(`/api/v1/tasks/${taskId}`, { token: primaryToken });
    const deleteResponse = await send(`/api/v1/tasks/${taskId}`, {
      method: 'DELETE',
      token: primaryToken
    });

    assert.equal(readResponse.status, 404);
    assert.equal(deleteResponse.status, 404);
    assert.equal(tasks.some((task) => task.id === taskId), true);
  });

  await t.test('task deletion returns 204 and removes the task', async () => {
    const created = await send('/api/v1/tasks', {
      method: 'POST',
      token: primaryToken,
      body: { title: 'Remove this task' }
    });

    const taskId = created.body.data.task.id;
    const response = await send(`/api/v1/tasks/${taskId}`, {
      method: 'DELETE',
      token: primaryToken
    });

    assert.equal(response.status, 204);
    assert.equal(tasks.some((task) => task.id === taskId), false);
  });

  await t.test('unknown routes return a consistent not-found response', async () => {
    const response = await send('/api/v1/does-not-exist');
    assert.equal(response.status, 404);
    assert.equal(response.body.error.code, 'NOT_FOUND');
  });
});
