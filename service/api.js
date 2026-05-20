import axios from 'axios';

// Ganti dengan IP komputer kamu
const API_BASE_URL = 'http://172.20.10.2:8080';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Get all hewans + dashboard
export const getAllHewans = async () => {
  try {
    const response = await api.get('/hewans');
    console.log('API Response FULL:', JSON.stringify(response.data, null, 2));
    return response.data;
  } catch (error) {
    console.error('API Error DETAIL:', error);
    if (error.response) {
      console.error('Error response:', error.response.data);
      return error.response.data;
    }
    return { status: 500, message: 'Gagal mengambil data', data: null };
  }
};

// Get by category
export const getHewansByCategory = async (category) => {
  try {
    const response = await api.get(`/hewans/${category}`);
    console.log(`API Response for category ${category}:`, JSON.stringify(response.data, null, 2));
    return response.data;
  } catch (error) {
    console.error('API Error:', error);
    return { status: 500, message: 'Gagal mengambil data', data: null };
  }
};

// Get detail by id
export const getHewanById = async (id) => {
  try {
    const response = await api.get(`/hewans/${id}`);
    return response.data;
  } catch (error) {
    console.error('API Error:', error);
    return { status: 500, message: 'Gagal mengambil detail', data: null };
  }
};

// Create building
export const createHewan = async (hewanData) => {
  try {
    const response = await api.post('/hewans', hewanData);
    return response.data;
  } catch (error) {
    console.error('API Error:', error);
    return { status: 500, message: 'Gagal menambahkan data', data: null };
  }
};

// Delete building
export const deleteHewan = async (id) => {
  try {
    const response = await api.delete(`/hewans/${id}`);
    return response.data;
  } catch (error) {
    console.error('API Error:', error);
    return { status: 500, message: 'Gagal menghapus data', data: null };
  }
};

export default api;