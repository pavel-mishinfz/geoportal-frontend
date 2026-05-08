import axios from 'axios';

const createClient = (port) => {
    const client = axios.create({
        baseURL: `http://${window.location.hostname}:${port}`,
    });

    client.interceptors.request.use((config) => {
        const token = sessionStorage.getItem('authToken');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    });

    return client;
};

export default createClient;
