import { useState } from 'react';
import { getAnalysis, runAnalysis as runAnalysisApi } from '../api/analysis';
import { getImages } from '../api/images';

const useAnalysis = () => {
    const [resultsCache, setResultsCache] = useState({});
    const [detections, setDetections] = useState([]);

    const fetchResults = async (polygonId) => {
        if (resultsCache[polygonId]) return resultsCache[polygonId];
        try {
            const data = await getAnalysis(polygonId);
            setResultsCache(prev => ({ ...prev, [polygonId]: data }));
            return data;
        } catch (error) {
            console.error('Ошибка при загрузке результатов анализа:', error);
        }
    };

    const runAnalysis = async (polygonId) => {
        try {
            const imagesData = await getImages(polygonId);
            const result = await runAnalysisApi({
                polygon_id: polygonId,
                images_ids: imagesData.map(item => item.id),
                images_paths: imagesData.map(item => item.url),
            });
            setResultsCache(prev => ({ ...prev, [polygonId]: result }));
        } catch (error) {
            console.error('Ошибка при запуске анализа:', error);
        }
    };

    const showResults = (polygonId) => {
        setDetections(resultsCache[polygonId] || []);
    };

    const clearDetections = () => setDetections([]);

    const invalidate = (polygonId) => {
        setResultsCache(prev => { const n = { ...prev }; delete n[polygonId]; return n; });
    };

    return {
        resultsCache,
        detections,
        fetchResults,
        runAnalysis,
        showResults,
        clearDetections,
        invalidate,
    };
};

export default useAnalysis;
