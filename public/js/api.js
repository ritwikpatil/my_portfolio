/**
 * API Service Layer
 * Connects frontend components to Express.js REST endpoints and SQLite database
 */

const API_BASE = '/api';

const api = {
  // 1. Fetch Profile Information
  async getProfile() {
    try {
      const res = await fetch(`${API_BASE}/profile`);
      if (!res.ok) throw new Error('Failed to fetch profile');
      return await res.json();
    } catch (err) {
      console.error('API Error [getProfile]:', err);
      return null;
    }
  },

  // 2. Fetch Projects (supports category and search query)
  async getProjects(category = 'All', search = '') {
    try {
      const params = new URLSearchParams();
      if (category && category !== 'All') params.append('category', category);
      if (search && search.trim() !== '') params.append('search', search.trim());

      const url = `${API_BASE}/projects?${params.toString()}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error('Failed to fetch projects');
      return await res.json();
    } catch (err) {
      console.error('API Error [getProjects]:', err);
      return [];
    }
  },

  // 3. Fetch Single Project by ID
  async getProject(id) {
    try {
      const res = await fetch(`${API_BASE}/projects/${id}`);
      if (!res.ok) throw new Error('Failed to fetch project details');
      return await res.json();
    } catch (err) {
      console.error('API Error [getProject]:', err);
      return null;
    }
  },

  // 4. Create New Project in Database
  async addProject(projectData) {
    try {
      const res = await fetch(`${API_BASE}/projects`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(projectData)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to create project');
      return data;
    } catch (err) {
      console.error('API Error [addProject]:', err);
      throw err;
    }
  },

  // 5. Fetch Skills
  async getSkills() {
    try {
      const res = await fetch(`${API_BASE}/skills`);
      if (!res.ok) throw new Error('Failed to fetch skills');
      return await res.json();
    } catch (err) {
      console.error('API Error [getSkills]:', err);
      return { all: [], categorized: {} };
    }
  },

  // 6. Fetch Education History
  async getEducation() {
    try {
      const res = await fetch(`${API_BASE}/education`);
      if (!res.ok) throw new Error('Failed to fetch education');
      return await res.json();
    } catch (err) {
      console.error('API Error [getEducation]:', err);
      return [];
    }
  },

  // 7. Fetch Certifications & Achievements
  async getCertifications() {
    try {
      const res = await fetch(`${API_BASE}/certifications`);
      if (!res.ok) throw new Error('Failed to fetch certifications');
      return await res.json();
    } catch (err) {
      console.error('API Error [getCertifications]:', err);
      return [];
    }
  },

  // 8. Submit Contact Message
  async sendContactMessage(payload) {
    try {
      const res = await fetch(`${API_BASE}/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to send message');
      return data;
    } catch (err) {
      console.error('API Error [sendContactMessage]:', err);
      throw err;
    }
  },

  // 9. Fetch Summary Stats
  async getStats() {
    try {
      const res = await fetch(`${API_BASE}/stats`);
      if (!res.ok) throw new Error('Failed to fetch stats');
      return await res.json();
    } catch (err) {
      console.error('API Error [getStats]:', err);
      return null;
    }
  }
};
