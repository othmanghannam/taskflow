import api from './client'
import { mockAuth } from './mockApi'

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true'

export const login = (email, password) =>
  USE_MOCK
    ? mockAuth.login(email, password)
    : api.post('/auth/login', { email, password }).then((r) => r.data)

export const register = (form) =>
  USE_MOCK
    ? mockAuth.register(form)
    : api.post('/auth/register', form).then((r) => r.data)
