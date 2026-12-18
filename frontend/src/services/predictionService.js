import api from './api';

export async function fetchPredictions(year = 2027) {
  const response = await api.get('/predictions', { params: { year } });
  return response.data;
}

export async function savePrediction(rashiKey, payload) {
  const response = await api.put(`/predictions/${rashiKey}`, payload);
  return response.data;
}
