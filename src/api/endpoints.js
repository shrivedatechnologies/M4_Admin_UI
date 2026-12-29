import { request } from './client'
import { mock } from './mock'
const real = {
  register: body => request('/auth/register', { method: 'POST', body }),
  login: body => request('/auth/login', { method: 'POST', body }),
  stats: () => request('/stats'),
  analyze: body => request('/analyze', { method: 'POST', body }),
  createComplaint: body => request('/complaints', { method: 'POST', body }),
  complaints: (q = {}) => request('/complaints?' + new URLSearchParams(Object.entries(q).filter(([, v]) => v))),
  complaint: id => request(`/complaints/${id}`),
  upvote: id => request(`/complaints/${id}/upvote`, { method: 'POST' }),
  servicemen: () => request('/servicemen'),
  assign: (id, serviceman_id) => request(`/complaints/${id}/assign`, { method: 'POST', body: { serviceman_id } }),
  myTasks: () => request('/my-tasks'),
  start: id => request(`/complaints/${id}/start`, { method: 'POST' }),
  captureToken: id => request(`/complaints/${id}/capture-token`, { method: 'POST' }),
  verify: (id, body) => request(`/complaints/${id}/verify`, { method: 'POST', body }),
  review: (id, decision, reason) => request(`/complaints/${id}/review`, { method: 'POST', body: { decision, reason } }),
  confirm: (id, body) => request(`/complaints/${id}/confirm`, { method: 'POST', body }),
  timeline: id => request(`/complaints/${id}/timeline`),
}
// Mock covers login and admin calls; other calls go to the real backend
export const api = import.meta.env.VITE_USE_MOCK === 'true' ? { ...real, ...mock } : real
