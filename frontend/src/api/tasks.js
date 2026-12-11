import api from './client'
import { mockTasks } from './mockApi'

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true'

export const getTasks = (params) =>
  USE_MOCK ? mockTasks.list(params) : api.get('/tasks', { params }).then((r) => r.data)

export const createTask = (task) =>
  USE_MOCK ? mockTasks.create(task) : api.post('/tasks', task).then((r) => r.data)

export const updateTask = (id, task) =>
  USE_MOCK ? mockTasks.update(id, task) : api.put(`/tasks/${id}`, task).then((r) => r.data)

export const deleteTask = (id) =>
  USE_MOCK ? mockTasks.remove(id) : api.delete(`/tasks/${id}`)
