import { useState } from 'react';
import { getAnalysis, runAnalysis as runAnalysisApi, deleteAnalysis as deleteAnalysisApi } from '../api/analysis';

const useAnalysis = () => {
    const [resultsCache, setResultsCache] = useState({});
    const [detections, setDetections] = useState([]);
    const [analysisRunIds, setAnalysisRunIds] = useState({});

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
            const result = await runAnalysisApi({
                area_id: polygonId,
                model_name: process.env.REACT_APP_MODEL_NAME,
            });
            setResultsCache(prev => ({ ...prev, [polygonId]: result }));
            setAnalysisRunIds(prev => ({ ...prev, [polygonId]: true }));
        } catch (error) {
            console.error('Ошибка при запуске анализа:', error);
        }
    };

    const deleteResults = async (polygonId) => {
        await deleteAnalysisApi(polygonId);
        setResultsCache(prev => ({ ...prev, [polygonId]: [] }));
        setAnalysisRunIds(prev => { const n = { ...prev }; delete n[polygonId]; return n; });
    };

    const showResults = (polygonId) => {
        setDetections(resultsCache[polygonId] || []);
    };

    const clearDetections = () => setDetections([]);

    const invalidate = (polygonId) => {
        setResultsCache(prev => { const n = { ...prev }; delete n[polygonId]; return n; });
        setAnalysisRunIds(prev => { const n = { ...prev }; delete n[polygonId]; return n; });
    };

    return {
        resultsCache,
        detections,
        analysisRunIds,
        fetchResults,
        runAnalysis,
        deleteResults,
        showResults,
        clearDetections,
        invalidate,
    };
};

export default useAnalysis;
