import { useState } from 'react';
import { getImages, previewImages as previewImagesApi, saveImages as saveImagesApi, deleteImages as deleteImagesApi, fetchImageBlob } from '../api/images';

const useImages = () => {
    const [imagesCache, setImagesCache] = useState({});
    const [preview, setPreview] = useState(null);

    const toOverlay = async (item) => {
        const imageId = item.image_id ?? item.id;
        const blobUrl = await fetchImageBlob(`/images/${imageId}/png`);
        return {
            image_id: imageId,
            blob_url: blobUrl,
            bounds: item.bounds,
        };
    };

    const fetchImages = async (polygonId) => {
        if (imagesCache[polygonId]) return imagesCache[polygonId];
        try {
            const data = await getImages(polygonId);
            let items = []
            items = await Promise.all(data.map(toOverlay));
            setImagesCache(prev => ({ ...prev, [polygonId]: items }));
            return items;
        } catch (error) {
            console.error('Ошибка при загрузке снимков:', error);
        }
    };

    const loadPreview = async (polygonId, startDate, endDate) => {
        try {
            const data = await previewImagesApi({
                area_id: polygonId,
                date_start: startDate,
                date_end: endDate,
                width: 512,
                height: 512,
            });
            const overlay = await Promise.all(data.map(toOverlay));
            setPreview(overlay);
            return overlay;
        } catch (error) {
            console.error('Ошибка при загрузке предпросмотра:', error);
        }
    };

    const savePreview = async (polygonId) => {
        try {
            const data = await saveImagesApi(polygonId);
            const items = await Promise.all(data.map(toOverlay));
            setImagesCache(prev => ({ ...prev, [polygonId]: items }));
            setPreview(null);
        } catch (error) {
            console.error('Ошибка при сохранении снимков:', error);
            throw error;
        }
    };

    const deleteImages = async (polygonId) => {
        await deleteImagesApi(polygonId);
        setImagesCache(prev => ({ ...prev, [polygonId]: [] }));
        setPreview(null);
    };

    const clearPreview = () => setPreview(null);

    const invalidate = (polygonId) => {
        setImagesCache(prev => { const n = { ...prev }; delete n[polygonId]; return n; });
        setPreview(null);
    };

    return {
        imagesCache,
        preview,
        fetchImages,
        loadPreview,
        savePreview,
        deleteImages,
        clearPreview,
        invalidate,
    };
};

export default useImages;
