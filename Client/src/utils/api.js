import axios from 'axios';

export const API_BASE = 'http://localhost:8888';

export const api = axios.create({
  baseURL: API_BASE,
});

api.interceptors.request.use(
  (config)=>{
    const token = sessionStorage.getItem('wehopp_token');
    if(token && !config.headers.Authorization)
    {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config
  },
  (error)=>{
    return Promise.reject(error);
  }
)