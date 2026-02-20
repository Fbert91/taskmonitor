import { http, HttpResponse } from 'msw';

const API = '/api';

// Mock data
const projects = [
  { id: 1, name: 'Project Alpha', description: 'First project', createdAt: '2024-01-01T00:00:00Z', isActive: true, tasks: [] },
  { id: 2, name: 'Project Beta', description: 'Second project', createdAt: '2024-01-02T00:00:00Z', isActive: true, tasks: [] },
];

const tasks = [
  { id: 1, projectId: 1, title: 'Setup CI', description: 'Configure CI pipeline', status: 0, priority: 2, createdAt: '2024-01-01T00:00:00Z', completedAt: null, subtasks: [] },
  { id: 2, projectId: 1, title: 'Write tests', description: 'Add unit tests', status: 1, priority: 1, createdAt: '2024-01-02T00:00:00Z', completedAt: null, subtasks: [] },
  { id: 3, projectId: 1, title: 'Deploy v1', description: 'Initial deployment', status: 2, priority: 3, createdAt: '2024-01-03T00:00:00Z', completedAt: '2024-01-10T00:00:00Z', subtasks: [] },
  { id: 4, projectId: 2, title: 'Design UI', description: 'Create mockups', status: 0, priority: 1, createdAt: '2024-01-04T00:00:00Z', completedAt: null, subtasks: [] },
];

let nextTaskId = 5;
let nextProjectId = 3;

export const handlers = [
  // Projects
  http.get(`${API}/projects`, () => HttpResponse.json(projects)),

  http.get(`${API}/projects/:id`, ({ params }) => {
    const project = projects.find(p => p.id === Number(params.id));
    return project ? HttpResponse.json(project) : new HttpResponse(null, { status: 404 });
  }),

  http.post(`${API}/projects`, async ({ request }) => {
    const body = await request.json() as any;
    const project = { id: nextProjectId++, ...body, createdAt: new Date().toISOString(), isActive: true, tasks: [] };
    projects.push(project);
    return HttpResponse.json(project, { status: 201 });
  }),

  http.put(`${API}/projects/:id`, async ({ params, request }) => {
    const project = projects.find(p => p.id === Number(params.id));
    if (!project) return new HttpResponse(null, { status: 404 });
    const body = await request.json() as any;
    Object.assign(project, body);
    return new HttpResponse(null, { status: 204 });
  }),

  // Tasks
  http.get(`${API}/tasks`, () => HttpResponse.json(tasks)),

  http.get(`${API}/tasks/:id`, ({ params }) => {
    const task = tasks.find(t => t.id === Number(params.id));
    return task ? HttpResponse.json(task) : new HttpResponse(null, { status: 404 });
  }),

  http.post(`${API}/tasks`, async ({ request }) => {
    const body = await request.json() as any;
    const task = { id: nextTaskId++, ...body, status: 0, createdAt: new Date().toISOString(), completedAt: null, subtasks: [] };
    tasks.push(task);
    return HttpResponse.json(task, { status: 201 });
  }),

  http.put(`${API}/tasks/:id/status`, async ({ params, request }) => {
    const task = tasks.find(t => t.id === Number(params.id));
    if (!task) return new HttpResponse(null, { status: 404 });
    const body = await request.json() as any;
    task.status = body.status;
    if (body.status === 2) task.completedAt = new Date().toISOString();
    return HttpResponse.json(task);
  }),

  http.put(`${API}/tasks/:id/complete`, ({ params }) => {
    const task = tasks.find(t => t.id === Number(params.id));
    if (!task) return new HttpResponse(null, { status: 404 });
    task.status = 2;
    task.completedAt = new Date().toISOString();
    return new HttpResponse(null, { status: 204 });
  }),

  http.get(`${API}/tasks/project/:projectId`, ({ params }) => {
    const filtered = tasks.filter(t => t.projectId === Number(params.projectId));
    return HttpResponse.json(filtered);
  }),

  http.get(`${API}/tasks/status/:status`, ({ params }) => {
    const filtered = tasks.filter(t => t.status === Number(params.status));
    return HttpResponse.json(filtered);
  }),
];
