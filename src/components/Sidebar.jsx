import React from 'react';
import PolygonItem from './PolygonItem';

const Sidebar = ({
    username,
    isSidebarOpen,
    setIsSidebarOpen,
    isAddingPolygon,
    isEditing,
    closeSidebar,
    polygonName,
    polygonImagesCache,
    preview,
    setPolygonName,
    polygons,
    selectedPolygonId,
    detectionResultsCache,
    analysisRunIds,
    handleAddPolygon,
    handleSavePolygon,
    handlePolygonSelect,
    handleEditPolygon,
    handleSaveEdit,
    handleCancelEdit,
    handleDeletePolygon,
    handleAnalysis,
    handlePreview,
    handleSavePreviewImages,
    handleShowSavedImages,
    handleShowAnalysisResult,
    handleDeleteResults,
    handleDeleteImages,
    handleHideSavedImages,
    handleHideAnalysisResult,
    handleCancelPreview,
    handleLogout,
    polygonCoordinates,
}) => {
    if (!isSidebarOpen) return null;

    return (
        <div className="sidebar">
            <div className="sidebar-header">
                <span>{username}</span>
                <button
                    className="close-btn"
                    onClick={() => closeSidebar()}
                >
                    ×
                </button>
            </div>

            <div className="add-polygon-section">
                {!isAddingPolygon ? (
                    <button className="add-polygon-btn" onClick={handleAddPolygon}>
                        Добавить полигон
                    </button>
                ) : (
                    <>
                        <input
                            type="text"
                            value={polygonName}
                            onChange={(e) => setPolygonName(e.target.value)}
                            placeholder="Название полигона"
                            className="polygon-name-input"
                        />
                        <button
                            className="save-polygon-btn"
                            onClick={() => handleSavePolygon(polygonCoordinates)}
                        >
                            Сохранить полигон
                        </button>
                    </>
                )}
            </div>

            <div className="polygons-list">
                {polygons.map((polygon) => (
                    <PolygonItem
                        key={polygon.id}
                        polygon={polygon}
                        isSelected={selectedPolygonId === polygon.id}
                        isEditing={isEditing}
                        polygonName={polygonName}
                        polygonImagesCache={polygonImagesCache}
                        preview={preview}
                        setPolygonName={setPolygonName}
                        detectionResultsCache={detectionResultsCache}
                        analysisRunIds={analysisRunIds}
                        handlePolygonSelect={handlePolygonSelect}
                        handleEditPolygon={handleEditPolygon}
                        handleSaveEdit={handleSaveEdit}
                        handleCancelEdit={handleCancelEdit}
                        handleDeletePolygon={handleDeletePolygon}
                        handleAnalysis={handleAnalysis}
                        handlePreview={handlePreview}
                        handleSavePreviewImages={handleSavePreviewImages}
                        handleShowSavedImages={handleShowSavedImages}
                        handleShowAnalysisResult={handleShowAnalysisResult}
                        handleDeleteResults={handleDeleteResults}
                        handleDeleteImages={handleDeleteImages}
                        handleHideSavedImages={handleHideSavedImages}
                        handleHideAnalysisResult={handleHideAnalysisResult}
                        handleCancelPreview={handleCancelPreview}
                    />
                ))}
            </div>

            <div className='logout' onClick={handleLogout}>
                <p>Выйти</p>
            </div>
        </div>
    );
};

export default Sidebar;