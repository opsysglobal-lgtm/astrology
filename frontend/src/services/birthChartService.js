import api from './api';

export async function searchBirthplaces(query) {
  const response = await api.get('/birth-chart/location/search', {
    params: { q: query },
  });
  return response.data?.data || [];
}

export async function generateBirthChart(payload) {
  const response = await api.post('/birth-chart/generate', payload);
  return response.data;
}

export async function fetchBirthChartByToken(reportToken) {
  const response = await api.get(`/birth-chart/report/${reportToken}`);
  return response.data?.data;
}

export async function fetchAdminBirthChartByEnquiry(enquiryId) {
  const response = await api.get(`/birth-chart/admin/enquiry/${enquiryId}`);
  return response.data?.data;
}
