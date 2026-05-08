import createClient from './client';

const client = createClient(8001);

export const getImages = (polygonId) =>
    client.get(`/images?polygon_id=${polygonId}`).then(r => r.data);

export const previewImages = (data) =>
    client.post('/images/preview', data).then(r => r.data);

export const saveImages = (polygonId) =>
    client.post(`/images/save?polygon_id=${polygonId}`).then(r => r.data);

export const deleteImages = (polygonId) =>
    client.delete(`/images?polygon_id=${polygonId}`).then(r => r.data);

export const getImageUrl = (localPath) => {
    const fileName = localPath.split(/[\\/]/).pop();
    return `http://${window.location.hostname}:8001/images/${fileName}`;
};
