import client from '../lib/axios';

export const api = {
  // Services
  getServices: async () => {
    const res = await client.get('/services');
    return res.data;
  },
  getServiceBySlug: async (slug) => {
    const res = await client.get(`/services/${slug}`);
    return res.data;
  },

  // Projects
  getProjects: async () => {
    const res = await client.get('/projects');
    return res.data;
  },
  getProjectById: async (id) => {
    const res = await client.get(`/projects/${id}`);
    return res.data;
  },

  // Gallery
  getGallery: async (category) => {
    const params = category ? { category } : {};
    const res = await client.get('/gallery', { params });
    return res.data;
  },

  // Testimonials
  getTestimonials: async () => {
    const res = await client.get('/testimonials');
    return res.data;
  },

  // Leads submission
  submitLead: async (leadData) => {
    const res = await client.post('/leads', leadData);
    return res.data;
  },

  // Settings
  getSettings: async () => {
    const res = await client.get('/settings');
    return res.data;
  }
};
