import axios from 'axios';

// Base URL: uses REACT_APP_API_URL env var (for deployment) or localhost for dev
const API = axios.create({
    baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000',
});

// Automatically attach JWT token to every outgoing request
API.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export default API;