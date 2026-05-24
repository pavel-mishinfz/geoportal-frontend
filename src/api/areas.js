import createClient from './client';

const client = createClient(process.env.REACT_APP_SERVER_PORT);

export const getPolygons = (userId) =>
    client.get(`/areas/user/${userId}`).then(r => r.data);

export const getPolygon = (polygonId) =>
    client.get(`/areas/${polygonId}`).then(r => r.data);

export const createPolygon = (data) =>
    client.post('/areas', data).then(r => r.data);

export const updatePolygon = (polygonId, data) =>
    client.put(`/areas/${polygonId}`, data).then(r => r.data);

export const deletePolygon = (polygonId) =>
    client.delete(`/areas/${polygonId}`).then(r => r.data);
