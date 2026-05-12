import React, { useState } from 'react';
import MapComponent from '../components/MapComponent';
import Sidebar from '../components/Sidebar';
import Modal from '../components/Modal';
import { useAuthContext } from '../context/AuthContext';
import usePolygons from '../hooks/usePolygons';
import useImages from '../hooks/useImages';
import useAnalysis from '../hooks/useAnalysis';
import '../css/Main.css';

const Main = () => {
    const { currentUser, handleLogout } = useAuthContext();
    const polygons = usePolygons(currentUser.id);
    const images = useImages();
    const analysis = useAnalysis();

    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [imageOverlays, setImageOverlays] = useState([]);

    const handlePolygonSelect = async (polygonId) => {
        if (polygons.selectedPolygonId === polygonId) {
            polygons.clearSelection();
            analysis.clearDetections();
            setImageOverlays([]);
            return;
        }
        setImageOverlays([]);
        await Promise.all([
            images.fetchImages(polygonId),
            analysis.fetchResults(polygonId),
        ]);
        polygons.selectPolygon(polygonId);
    };

    const handleSavePolygon = async (coordinates, polygonId) => {
        await polygons.savePolygon(coordinates, polygonId);
        setIsSidebarOpen(true);
    };

    const handleDeletePolygon = async () => {
        try {
            await polygons.removePolygon(polygons.selectedPolygonId);
            analysis.invalidate(polygons.selectedPolygonId);
            analysis.clearDetections();
            images.invalidate(polygons.selectedPolygonId);
            setImageOverlays([]);
        } catch (error) {
            console.error('Ошибка при удалении полигона:', error);
        }
        setIsDeleteModalOpen(false);
    };

    const handlePreview = async (startDate, endDate) => {
        const data = await images.loadPreview(
            polygons.selectedPolygonId,
            startDate,
            endDate,
        );
        if (data) setImageOverlays(data);
    };

    const handleSavePreviewImages = async () => {
        await images.savePreview(polygons.selectedPolygonId);
        setImageOverlays([]);
    };

    const handleShowSavedImages = () => {
        const overlays = images.imagesCache[polygons.selectedPolygonId] || [];
        setImageOverlays(overlays);
    };

    const handleShowAnalysisResult = () => {
        const polygonId = polygons.selectedPolygonId;
        analysis.showResults(polygonId);
        setImageOverlays(images.imagesCache[polygonId] || []);
    };

    const handleDeleteResults = async () => {
        const polygonId = polygons.selectedPolygonId;
        try {
            await analysis.deleteResults(polygonId);
            await images.deleteImages(polygonId);
            analysis.clearDetections();
            setImageOverlays([]);
        } catch (error) {
            console.error('Ошибка при удалении результатов:', error);
        }
    };

    const handleDeleteImages = async () => {
        const polygonId = polygons.selectedPolygonId;
        try {
            await images.deleteImages(polygonId);
            analysis.invalidate(polygonId);
            setImageOverlays([]);
        } catch (error) {
            console.error('Ошибка при удалении снимков:', error);
        }
    };

    const handleHideSavedImages = () => {
        setImageOverlays([]);
    };

    const handleHideAnalysisResult = () => {
        analysis.clearDetections();
        setImageOverlays([]);
    };

    const handleCancelPreview = () => {
        images.clearPreview();
        setImageOverlays([]);
    };

    const closeSidebar = () => {
        setIsSidebarOpen(false);
        polygons.clearSelection();
        analysis.clearDetections();
        setImageOverlays([]);
    };

    return (
        <div style={{ position: 'relative' }}>
            <MapComponent
                polygonCoordinates={polygons.polygonCoordinates}
                selectedPolygonCoords={polygons.selectedPolygonCoords}
                isAddingPolygon={polygons.isAddingPolygon}
                isEditing={polygons.isEditing}
                handleMapClick={polygons.handleMapClick}
                handlePlacemarkDrag={polygons.handlePlacemarkDrag}
                handlePlacemarkDblClick={polygons.handlePlacemarkDblClick}
                setIsSidebarOpen={setIsSidebarOpen}
                detections={analysis.detections}
                imageOverlays={imageOverlays}
            />
            <Sidebar
                username={currentUser.username}
                isSidebarOpen={isSidebarOpen}
                setIsSidebarOpen={setIsSidebarOpen}
                isAddingPolygon={polygons.isAddingPolygon}
                isEditing={polygons.isEditing}
                closeSidebar={closeSidebar}
                polygonName={polygons.polygonName}
                polygonImagesCache={images.imagesCache}
                preview={images.preview}
                setPolygonName={polygons.setPolygonName}
                polygons={polygons.polygons}
                selectedPolygonId={polygons.selectedPolygonId}
                detectionResultsCache={analysis.resultsCache}
                analysisRunIds={analysis.analysisRunIds}
                handleAddPolygon={polygons.startAdd}
                handleSavePolygon={handleSavePolygon}
                handlePolygonSelect={handlePolygonSelect}
                handleEditPolygon={polygons.startEdit}
                handleSaveEdit={polygons.saveEdit}
                handleCancelEdit={polygons.cancelEdit}
                handleDeletePolygon={() => setIsDeleteModalOpen(true)}
                handleAnalysis={() => analysis.runAnalysis(polygons.selectedPolygonId)}
                handlePreview={handlePreview}
                handleSavePreviewImages={handleSavePreviewImages}
                handleShowSavedImages={handleShowSavedImages}
                handleShowAnalysisResult={handleShowAnalysisResult}
                handleDeleteResults={handleDeleteResults}
                handleDeleteImages={handleDeleteImages}
                handleHideSavedImages={handleHideSavedImages}
                handleHideAnalysisResult={handleHideAnalysisResult}
                handleCancelPreview={handleCancelPreview}
                handleLogout={handleLogout}
                polygonCoordinates={polygons.polygonCoordinates}
            />

            <Modal
                title="Подтвердить удаление"
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                onConfirm={handleDeletePolygon}
                message={`Вы уверены, что хотите удалить полигон ${polygons.polygonName}?`}
            />
        </div>
    );
};

export default Main;
