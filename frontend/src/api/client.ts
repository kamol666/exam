import axios from 'axios';

const apiBaseUrl = import.meta.env.VITE_API_URL ?? '/api';

const apiClient = axios.create({
  baseURL: apiBaseUrl,
  withCredentials: false,
});

export const setAuthToken = (token: string | null) => {
  if (token) {
    apiClient.defaults.headers.common.Authorization = `Bearer ${token}`;
  } else {
    delete apiClient.defaults.headers.common.Authorization;
  }
};

export default apiClient;
