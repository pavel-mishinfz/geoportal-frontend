import { useState, useCallback, useEffect } from 'react';
import { getPolygons, getPolygon, createPolygon, updatePolygon, deletePolygon as deletePolygonApi } from '../api/areas';
import { deleteImages } from '../api/images';
import { deleteAnalysis } from '../api/analysis';

const usePolygons = (userId) => {
    const [polygons, setPolygons] = useState([]);
    const [selectedPolygonId, setSelectedPolygonId] = useState(null);
    const [selectedPolygonCoords, setSelectedPolygonCoords] = useState(null);
    const [polygonCoordinates, setPolygonCoordinates] = useState([]);
    const [isAddingPolygon, setIsAddingPolygon] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [polygonName, setPolygonName] = useState('');

    const refresh = useCallback(async () => {
        if (!userId) return;
        try {
            const data = await getPolygons(userId);
            setPolygons(data);
        } catch (error) {
            console.error('Ошибка при загрузке полигонов:', error);
        }
    }, [userId]);

    useEffect(() => {
        refresh();
    }, [refresh]);

    const handleMapClick = (e) => {
        if (!isAddingPolygon && !isEditing) return;
        setPolygonCoordinates(prev => [...prev, e.get('coords')]);
    };

    const handlePlacemarkDrag = (index, newCoords) => {
        setPolygonCoordinates(prev => {
            const updated = [...prev];
            updated[index] = newCoords;
            return updated;
        });
    };

    const handlePlacemarkDblClick = (index) => {
        if (!isAddingPolygon && !isEditing) return;
        setPolygonCoordinates(prev => prev.filter((_, i) => i !== index));
    };

    const startAdd = () => {
        setIsAddingPolygon(true);
        setSelectedPolygonCoords(null);
        setSelectedPolygonId(null);
    };

    const savePolygon = async (coordinates, polygonId = null) => {
        if (coordinates.length < 3) {
            console.log('Полигон должен содержать как минимум 3 точки.');
            return;
        }
        try {
            const body = {
                user_id: userId,
                name: polygonName,
                geometry: {
                    type: 'Polygon',
                    coordinates: [[...coordinates, coordinates[0]]],
                },
            };

            if (polygonId) {
                await updatePolygon(polygonId, body);
                setSelectedPolygonCoords(coordinates);
                setSelectedPolygonId(polygonId);
            } else {
                await createPolygon(body);
            }

            setPolygonCoordinates([]);
            setIsAddingPolygon(false);
            setIsEditing(false);
            setPolygonName('');
            await refresh();
        } catch (error) {
            console.error('Ошибка при сохранении полигона:', error);
        }
    };

    const selectPolygon = async (polygonId) => {
        try {
            const polygon = await getPolygon(polygonId);
            const coords = polygon.geometry.coordinates[0].slice(0, -1);
            setSelectedPolygonCoords(coords);
            setSelectedPolygonId(polygonId);
            setPolygonCoordinates([]);
            setIsAddingPolygon(false);
            setIsEditing(false);
            setPolygonName(polygon.name);
        } catch (error) {
            console.error('Ошибка при загрузке полигона:', error);
        }
    };

    const clearSelection = () => {
        setSelectedPolygonCoords(null);
        setSelectedPolygonId(null);
        setPolygonCoordinates([]);
        setIsAddingPolygon(false);
        setIsEditing(false);
        setPolygonName('');
    };

    const startEdit = () => {
        setIsEditing(true);
        setPolygonCoordinates(selectedPolygonCoords);
        setSelectedPolygonCoords(null);
    };

    const saveEdit = async () => {
        await savePolygon(polygonCoordinates, selectedPolygonId);
    };

    const cancelEdit = () => {
        setIsEditing(false);
        setPolygonCoordinates([]);
        setSelectedPolygonCoords(null);
        setSelectedPolygonId(null);
    };

    const removePolygon = async (polygonId) => {
        await deletePolygonApi(polygonId);
        // await Promise.allSettled([
        //     deleteImages(polygonId),
        //     deleteAnalysis(polygonId),
        // ]);
        clearSelection();
        await refresh();
    };

    return {
        polygons,
        selectedPolygonId,
        selectedPolygonCoords,
        polygonCoordinates,
        isAddingPolygon,
        isEditing,
        polygonName,
        setPolygonName,
        refresh,
        handleMapClick,
        handlePlacemarkDrag,
        handlePlacemarkDblClick,
        startAdd,
        savePolygon,
        selectPolygon,
        clearSelection,
        startEdit,
        saveEdit,
        cancelEdit,
        removePolygon,
    };
};

export default usePolygons;
