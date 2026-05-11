import createClient from './client';

const client = createClient(process.env.REACT_APP_SERVER_PORT);

export const login = (email, password) => {
    const body = new URLSearchParams();
    body.append('username', email);
    body.append('password', password);
    return client.post('/auth/jwt/login', body, {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    }).then(r => r.data);
};

export const logout = () =>
    client.post('/auth/jwt/logout').then(r => r.data);

export const register = (data) =>
    client.post('/auth/register', data).then(r => r.data);

export const forgotPassword = (email) =>
    client.post('/auth/forgot-password', { email }).then(r => r.data);

export const resetPassword = (token, password) =>
    client.post('/auth/reset-password', { token, password }).then(r => r.data);

export const getMe = () =>
    client.get('/users/me').then(r => r.data);
