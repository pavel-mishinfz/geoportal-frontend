import createClient from './client';

const client = createClient(process.env.REACT_APP_SERVER_PORT);

export const getAnalysis = (polygonId) =>
    client.get(`/analysis?area_id=${polygonId}`).then(r => r.data);

export const runAnalysis = (data) =>
    client.post('/analysis', data).then(r => r.data);

export const deleteAnalysis = (polygonId) =>
    client.delete(`/analysis?polygon_id=${polygonId}`).then(r => r.data);
