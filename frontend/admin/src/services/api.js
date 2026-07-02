import client from '../lib/axios';

export const api = {
  // Authentication
  login: async (email, password) => {
    const res = await client.post('/auth/login', { email, password });
    return res.data;
  },
  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('adminData');
    window.location.href = '/login';
  },
  getCurrentUser: () => {
    return JSON.parse(localStorage.getItem('adminData') || 'null');
  },

  // Dashboard Stats
  getDashboardStats: async () => {
    const res = await client.get('/dashboard');
    return res.data;
  },

  // Leads
  getLeads: async () => {
    const res = await client.get('/leads');
    return res.data;
  },
  updateLeadStatus: async (id, status) => {
    const res = await client.patch(`/leads/${id}/status`, { status });
    return res.data;
  },

  // Services
  getServices: async () => {
    const res = await client.get('/services');
    return res.data;
  },
  addService: async (serviceData) => {
    const res = await client.post('/services', serviceData);
    return res.data;
  },
  updateService: async (id, serviceData) => {
    const res = await client.put(`/services/${id}`, serviceData);
    return res.data;
  },
  deleteService: async (id) => {
    const res = await client.delete(`/services/${id}`);
    return res.data;
  },

  // Projects
  getProjects: async () => {
    const res = await client.get('/projects');
    return res.data;
  },
  addProject: async (projectData) => {
    const res = await client.post('/projects', projectData);
    return res.data;
  },
  deleteProject: async (id) => {
    const res = await client.delete(`/projects/${id}`);
    return res.data;
  },

  // Gallery
  getGallery: async () => {
    const res = await client.get('/gallery');
    return res.data;
  },
  addGalleryItem: async (galleryData) => {
    const res = await client.post('/gallery', galleryData);
    return res.data;
  },
  deleteGalleryItem: async (id) => {
    const res = await client.delete(`/gallery/${id}`);
    return res.data;
  },

  // Testimonials
  getTestimonials: async () => {
    const res = await client.get('/testimonials');
    return res.data;
  },
  addTestimonial: async (testiData) => {
    const res = await client.post('/testimonials', testiData);
    return res.data;
  },
  updateTestimonial: async (id, testiData) => {
    const res = await client.put(`/testimonials/${id}`, testiData);
    return res.data;
  },

  // Settings
  getSettings: async () => {
    const res = await client.get('/settings');
    return res.data;
  },
  updateSettings: async (settingsData) => {
    const res = await client.put('/settings', settingsData);
    return res.data;
  }
};
