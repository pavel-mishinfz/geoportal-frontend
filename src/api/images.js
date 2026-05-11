import createClient from './client';

const client = createClient(process.env.REACT_APP_SERVER_PORT);

export const getImages = (polygonId) =>
    client.get(`/images?area_id=${polygonId}`).then(r => r.data);

export const previewImages = (data) =>
    client.post('/images/preview', data).then(r => r.data);

export const saveImages = (polygonId) =>
    client.post(`/images/save`, { 
        area_id: polygonId
    }).then(r => r.data);

export const deleteImages = (polygonId) =>
    client.delete(`/images?polygon_id=${polygonId}`).then(r => r.data);

export const fetchImageBlob = (path) =>
    client.get(path, { responseType: 'blob' }).then(r => URL.createObjectURL(r.data));
