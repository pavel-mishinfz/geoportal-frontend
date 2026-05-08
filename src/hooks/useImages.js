import { useState } from 'react';
import { getImages, previewImages as previewImagesApi, saveImages as saveImagesApi, getImageUrl } from '../api/images';

const useImages = () => {
    const [imagesCache, setImagesCache] = useState({});
    const [savedImages, setSavedImages] = useState({});
    const [preview, setPreview] = useState(null);

    const fetchImages = async (polygonId) => {
        if (imagesCache[polygonId]) return imagesCache[polygonId];
        try {
            const data = await getImages(polygonId);
            const urlList = data.map(item => item.url);
            setImagesCache(prev => ({ ...prev, [polygonId]: urlList }));
            return urlList;
        } catch (error) {
            console.error('Ошибка при загрузке снимков:', error);
        }
    };

    const loadPreview = async (polygonId, coords, startDate, endDate) => {
        try {
            const data = await previewImagesApi({
                id: polygonId,
                geometry_geojson: { type: 'Polygon', coordinates: [coords] },
                date_start: startDate,
                date_end: endDate,
                resolution: 10,
            });
            setPreview(data);
            return data;
        } catch (error) {
            console.error('Ошибка при загрузке предпросмотра:', error);
        }
    };

    const savePreview = async (polygonId) => {
        try {
            const data = await saveImagesApi(polygonId);
            const urlList = data.map(item => item.url);
            setImagesCache(prev => ({ ...prev, [polygonId]: urlList }));
            setPreview(null);
        } catch (error) {
            console.error('Ошибка при сохранении снимков:', error);
            throw error;
        }
    };

    const fetchSavedImages = async (polygonId) => {
        if (savedImages[polygonId]) return savedImages[polygonId];
        try {
            const data = await getImages(polygonId);
            const items = data.map(item => ({
                image_id: item.id,
                preview: getImageUrl(item.url),
            }));
            setSavedImages(prev => ({ ...prev, [polygonId]: items }));
            return items;
        } catch (error) {
            console.error('Ошибка при получении снимков:', error);
        }
    };

    const invalidate = (polygonId) => {
        setImagesCache(prev => { const n = { ...prev }; delete n[polygonId]; return n; });
        setSavedImages(prev => { const n = { ...prev }; delete n[polygonId]; return n; });
    };

    return {
        imagesCache,
        savedImages,
        preview,
        fetchImages,
        loadPreview,
        savePreview,
        fetchSavedImages,
        invalidate,
    };
};

export default useImages;
