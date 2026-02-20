/**
 * API service tests - testing fetch calls with MSW
 */
import '@testing-library/jest-dom';

const API_BASE = '/api';

// Simple API service to test
const api = {
  async getProjects() {
    const res = await fetch(`${API_BASE}/projects`);
    return res.json();
  },
  async createProject(name: string, description: string) {
    const res = await fetch(`${API_BASE}/projects`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, description }),
    });
    return res.json();
  },
  async getTasks() {
    const res = await fetch(`${API_BASE}/tasks`);
    return res.json();
  },
  async createTask(data: { projectId: number; title: string; description: string; priority: number }) {
    const res = await fetch(`${API_BASE}/tasks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return res.json();
  },
  async updateTaskStatus(id: number, status: number) {
    const res = await fetch(`${API_BASE}/tasks/${id}/status`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    return res.json();
  },
  async completeTask(id: number) {
    return fetch(`${API_BASE}/tasks/${id}/complete`, { method: 'PUT' });
  },
  async getTasksByProject(projectId: number) {
    const res = await fetch(`${API_BASE}/tasks/project/${projectId}`);
    return res.json();
  },
  async getTasksByStatus(status: number) {
    const res = await fetch(`${API_BASE}/tasks/status/${status}`);
    return res.json();
  },
};

describe('API Service with MSW', () => {
  it('fetches all projects', async () => {
    const projects = await api.getProjects();
    expect(projects).toHaveLength(2);
    expect(projects[0].name).toBe('Project Alpha');
  });

  it('creates a project', async () => {
    const project = await api.createProject('New Proj', 'Desc');
    expect(project.name).toBe('New Proj');
    expect(project.id).toBeDefined();
  });

  it('fetches all tasks', async () => {
    const tasks = await api.getTasks();
    expect(tasks.length).toBeGreaterThanOrEqual(4);
  });

  it('creates a task', async () => {
    const task = await api.createTask({
      projectId: 1,
      title: 'API Test Task',
      description: 'Created via test',
      priority: 2,
    });
    expect(task.title).toBe('API Test Task');
    expect(task.status).toBe(0); // Todo
  });

  it('updates task status', async () => {
    const updated = await api.updateTaskStatus(1, 1); // InProgress
    expect(updated.status).toBe(1);
  });

  it('completes a task', async () => {
    const res = await api.completeTask(1);
    expect(res.status).toBe(204);
  });

  it('fetches tasks by project', async () => {
    const tasks = await api.getTasksByProject(1);
    expect(tasks.length).toBeGreaterThanOrEqual(3);
    tasks.forEach((t: any) => expect(t.projectId).toBe(1));
  });

  it('fetches tasks by status', async () => {
    const todoTasks = await api.getTasksByStatus(0);
    todoTasks.forEach((t: any) => expect(t.status).toBe(0));
  });
});
