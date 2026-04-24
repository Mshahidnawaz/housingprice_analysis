import axios from 'axios';

const API_URL = 'http://localhost:8000';

export const getSummary = async () => {
  const response = await axios.get(`${API_URL}/data/summary`);
  return response.data;
};

export const getCorrelation = async () => {
  const response = await axios.get(`${API_URL}/eda/correlation`);
  return response.data;
};

export const getPriceDistribution = async () => {
  const response = await axios.get(`${API_URL}/eda/price-distribution`);
  return response.data;
};

export const getPriceByCategory = async (column) => {
  const response = await axios.get(`${API_URL}/eda/price-by-category?column=${column}`);
  return response.data;
};

export const predictPrice = async (propertyData) => {
  const response = await axios.post(`${API_URL}/predict`, propertyData);
  return response.data;
};

// CRUD Operations for Admin Panel
export const getProperties = async (skip = 0, limit = 50) => {
  const response = await axios.get(`${API_URL}/admin/properties?skip=${skip}&limit=${limit}`);
  return response.data;
};

export const createProperty = async (propertyData) => {
  const response = await axios.post(`${API_URL}/admin/properties`, propertyData);
  return response.data;
};

export const updateProperty = async (id, propertyData) => {
  const response = await axios.put(`${API_URL}/admin/properties/${id}`, propertyData);
  return response.data;
};

export const deleteProperty = async (id) => {
  const response = await axios.delete(`${API_URL}/admin/properties/${id}`);
  return response.data;
};

export const retrainModel = async () => {
  const response = await axios.post(`${API_URL}/admin/retrain`);
  return response.data;
};
