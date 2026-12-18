import api from './api';

/**
 * Submits a new consultation enquiry to the backend API.
 * @param {object} payload
 * @returns {Promise<{ message: string, data: object }>}
 */
export async function submitEnquiry(payload) {
  const response = await api.post('/enquiries', payload);
  return response.data;
}

/**
 * Fetches paginated enquiries for the authenticated admin dashboard.
 * @param {{ status?: string, search?: string, page?: number, limit?: number }} params
 */
export async function fetchEnquiries(params = {}) {
  const response = await api.get('/enquiries', { params });
  return response.data;
}

/**
 * Updates an enquiry's status and/or admin_notes.
 * @param {number} id
 * @param {{ status?: string, admin_notes?: string|null }} payload
 */
export async function updateEnquiry(id, payload) {
  const response = await api.patch(`/enquiries/${id}`, payload);
  return response.data;
}

/**
 * Deletes an enquiry by ID.
 * @param {number} id
 */
export async function deleteEnquiry(id) {
  const response = await api.delete(`/enquiries/${id}`);
  return response.data;
}
