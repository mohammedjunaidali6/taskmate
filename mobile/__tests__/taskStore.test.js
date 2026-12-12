import { useTaskStore } from '../src/store/taskStore';
import { taskService } from '../src/services/taskService';

jest.mock('../src/services/taskService', () => ({
  taskService: {
    list: jest.fn(),
    summary: jest.fn(),
    getById: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    remove: jest.fn()
  }
}));

const pagination = { page: 1, limit: 100, total: 1, totalPages: 1 };
const tasks = [{
  id: 'task-1',
  title: 'Prepare release',
  description: '',
  priority: 'medium',
  status: 'pending',
  due_at: null
}];

describe('taskStore', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    useTaskStore.getState().reset();
  });

  it('loads tasks and pagination from the API', async () => {
    taskService.list.mockResolvedValue({ items: tasks, pagination });

    const result = await useTaskStore.getState().fetchTasks({ q: 'release' });

    expect(taskService.list).toHaveBeenCalledWith({ page: 1, limit: 100, q: 'release' });
    expect(result).toEqual(tasks);
    expect(useTaskStore.getState().tasks).toEqual(tasks);
    expect(useTaskStore.getState().pagination).toEqual(pagination);
  });

  it('stores a readable error when the API request fails', async () => {
    taskService.list.mockRejectedValue({ userMessage: 'Unable to connect.' });

    const result = await useTaskStore.getState().fetchTasks();

    expect(result).toBeNull();
    expect(useTaskStore.getState().error).toBe('Unable to connect.');
    expect(useTaskStore.getState().isLoading).toBe(false);
  });
});
