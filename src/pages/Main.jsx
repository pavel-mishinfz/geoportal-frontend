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
    const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);
    const [isShowImagesModalOpen, setIsShowImagesModalOpen] = useState(false);

    const handlePolygonSelect = async (polygonId) => {
        if (polygons.selectedPolygonId === polygonId) {
            polygons.clearSelection();
            analysis.clearDetections();
            return;
        }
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
        } catch (error) {
            console.error('Ошибка при удалении полигона:', error);
        }
        setIsDeleteModalOpen(false);
    };

    const handlePreview = async (startDate, endDate) => {
        const data = await images.loadPreview(
            polygons.selectedPolygonId,
            polygons.selectedPolygonCoords,
            startDate,
            endDate,
        );
        if (data) setIsPreviewModalOpen(true);
    };

    const handleSavePreviewImages = async () => {
        await images.savePreview(polygons.selectedPolygonId);
        setIsPreviewModalOpen(false);
    };

    const handleShowSavedImages = async () => {
        await images.fetchSavedImages(polygons.selectedPolygonId);
        setIsShowImagesModalOpen(true);
    };

    const closeModal = () => {
        setIsDeleteModalOpen(false);
        setIsPreviewModalOpen(false);
        setIsShowImagesModalOpen(false);
    };

    const closeSidebar = () => {
        setIsSidebarOpen(false);
        polygons.clearSelection();
        analysis.clearDetections();
    };

    return (
        <div style={{ position: 'relative' }}>
            <MapComponent
                polygonCoordinates={polygons.polygonCoordinates}
                selectedPolygonCoords={polygons.selectedPolygonCoords}
                isAddingPolygon={polygons.isAddingPolygon}
                isEditing={polygons.isEditing}
                handleMapClick={polygons.handleMapClick}
                handleMapDblClick={(e) => { e.preventDefault(); e.stopPropagation(); }}
                handlePlacemarkDrag={polygons.handlePlacemarkDrag}
                handlePlacemarkDblClick={polygons.handlePlacemarkDblClick}
                setIsSidebarOpen={setIsSidebarOpen}
                detections={analysis.detections}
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
                setPolygonName={polygons.setPolygonName}
                polygons={polygons.polygons}
                selectedPolygonId={polygons.selectedPolygonId}
                detectionResultsCache={analysis.resultsCache}
                handleAddPolygon={polygons.startAdd}
                handleSavePolygon={handleSavePolygon}
                handlePolygonSelect={handlePolygonSelect}
                handleEditPolygon={polygons.startEdit}
                handleSaveEdit={polygons.saveEdit}
                handleCancelEdit={polygons.cancelEdit}
                handleDeletePolygon={() => setIsDeleteModalOpen(true)}
                handleAnalysis={() => analysis.runAnalysis(polygons.selectedPolygonId)}
                handlePreview={handlePreview}
                handleShowSavedImages={handleShowSavedImages}
                handleShowAnalysisResult={() => analysis.showResults(polygons.selectedPolygonId)}
                handleLogout={handleLogout}
                polygonCoordinates={polygons.polygonCoordinates}
            />

            <Modal
                title="Сохраненные снимки"
                isOpen={isShowImagesModalOpen}
                onClose={closeModal}
                onCloseTxt="Закрыть"
                onConfirm={null}
                images={images.savedImages[polygons.selectedPolygonId]}
            />
            <Modal
                title="Предпросмотр снимков"
                isOpen={isPreviewModalOpen}
                onClose={closeModal}
                onConfirm={handleSavePreviewImages}
                onConfirmTxt="Сохранить снимки"
                images={images.preview}
            />
            <Modal
                title="Подтвердить удаление"
                isOpen={isDeleteModalOpen}
                onClose={closeModal}
                onConfirm={handleDeletePolygon}
                message={`Вы уверены, что хотите удалить полигон ${polygons.polygonName}?`}
            />
        </div>
    );
};

export default Main;
