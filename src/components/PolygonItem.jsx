import React, { useState, useEffect } from 'react';
import Loader from './Loader';

const PolygonItem = ({
    polygon,
    isSelected,
    isEditing,
    polygonName,
    polygonImagesCache,
    preview,
    setPolygonName,
    detectionResultsCache,
    analysisRunIds,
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
}) => {
    const today = new Date();
    const oneYearAgo = new Date();
    oneYearAgo.setFullYear(today.getFullYear() - 1);

    const formatDate = (date) => date.toISOString().split('T')[0];

    const [startDate, setStartDate] = useState(formatDate(oneYearAgo));
    const [endDate, setEndDate] = useState(formatDate(today));
    const [isLoading, setIsLoading] = useState(true);
    const [isActionLoading, setIsActionLoading] = useState(false);
    const [imagesVisible, setImagesVisible] = useState(false);
    const [resultsVisible, setResultsVisible] = useState(false);

    useEffect(() => {
        if (polygonImagesCache[polygon.id] !== undefined) {
            setIsLoading(false);
        } else {
            setIsLoading(true);
        }
    }, [polygonImagesCache, polygon.id]);

    useEffect(() => {
        if (!isSelected) {
            setImagesVisible(false);
            setResultsVisible(false);
        }
    }, [isSelected]);

    const hasDetectionResults = detectionResultsCache[polygon.id]?.length > 0;
    const hasSavedImages = polygonImagesCache[polygon.id]?.length > 0;
    const analysisRanEmpty = hasSavedImages
        && analysisRunIds[polygon.id]
        && !hasDetectionResults;
    const datesDisabled = hasDetectionResults || hasSavedImages;
    const showEditButton = !hasDetectionResults && !hasSavedImages;

    const toggleImages = (e) => {
        e.stopPropagation();
        if (imagesVisible) {
            handleHideSavedImages();
            setImagesVisible(false);
        } else {
            handleShowSavedImages();
            setImagesVisible(true);
        }
    };

    const toggleResults = (e) => {
        e.stopPropagation();
        if (resultsVisible) {
            handleHideAnalysisResult();
            setResultsVisible(false);
        } else {
            handleShowAnalysisResult();
            setResultsVisible(true);
        }
    };

    return (
        <>
            <div
                className={`polygon-item ${isSelected ? 'selected' : ''}`}
                onClick={() => handlePolygonSelect(polygon.id)}
            >
                <div className="polygon-label">
                    {isSelected && isEditing ? (
                        <input
                            type="text"
                            value={polygonName}
                            onChange={(e) => setPolygonName(e.target.value)}
                            placeholder="Название полигона"
                            className="polygon-name-input"
                            onClick={(e) => e.stopPropagation()}
                        />
                    ) : (
                        <span className="polygon-name">{polygon.name}</span>
                    )}
                    <span>
                        {new Date(polygon.created_at).toLocaleDateString()}{' '}
                        {new Date(polygon.created_at).toLocaleTimeString()}
                    </span>
                </div>

                {isSelected && (
                    <div className="polygon-controls">
                        {!isEditing ? (
                            <>
                                {showEditButton && (
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleEditPolygon(polygon.id);
                                        }}
                                        className="control-btn"
                                    >
                                        <img src="/assets/pencil.svg" alt="Edit" />
                                    </button>
                                )}
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        handleDeletePolygon(polygon.id);
                                    }}
                                    className="control-btn"
                                >
                                    <img src="/assets/trash.svg" alt="Delete" />
                                </button>
                            </>
                        ) : (
                            <>
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        handleSaveEdit();
                                    }}
                                    className="control-btn"
                                >
                                    <img src="/assets/save.svg" alt="Save" />
                                </button>
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        handleCancelEdit();
                                    }}
                                    className="control-btn"
                                >
                                    <img src="/assets/cancel.svg" alt="Cancel" />
                                </button>
                            </>
                        )}
                    </div>
                )}
            </div>

            {isSelected && (
                <div className="polygon-footer">
                    <div className="polygon-footer__date">
                        <div className="date-field">
                            <label htmlFor="start-date">Дата начала</label>
                            <input
                                id="start-date"
                                type="date"
                                value={startDate}
                                onChange={(e) => setStartDate(e.target.value)}
                                className="styled-date-input"
                                disabled={datesDisabled}
                            />
                        </div>
                        <div className="date-field">
                            <label htmlFor="end-date">Дата окончания</label>
                            <input
                                id="end-date"
                                type="date"
                                value={endDate}
                                onChange={(e) => setEndDate(e.target.value)}
                                className="styled-date-input"
                                disabled={datesDisabled}
                            />
                        </div>
                    </div>

                    {isLoading ? (
                        <Loader />
                    ) : hasDetectionResults ? (
                        <div className="polygon-footer__actions">
                            <button
                                onClick={toggleResults}
                                className="preview-btn"
                                disabled={isActionLoading}
                            >
                                {resultsVisible ? 'Скрыть результаты' : 'Показать результаты'}
                            </button>
                            <button
                                onClick={async (e) => {
                                    e.stopPropagation();
                                    setIsActionLoading(true);
                                    await handleDeleteResults();
                                    setResultsVisible(false);
                                    setIsActionLoading(false);
                                }}
                                className="analysis-btn"
                                disabled={isActionLoading}
                            >
                                {isActionLoading ? <Loader /> : 'Удалить результаты'}
                            </button>
                        </div>
                    ) : hasSavedImages ? (
                        <div className="polygon-footer__actions">
                            <button
                                onClick={toggleImages}
                                className="preview-btn"
                                disabled={isActionLoading}
                            >
                                {imagesVisible ? 'Скрыть снимки' : 'Показать снимки'}
                            </button>
                            {analysisRanEmpty ? (
                                <div className="no-results-badge">Нет результатов</div>
                            ) : (
                                <button
                                    onClick={async (e) => {
                                        e.stopPropagation();
                                        setIsActionLoading(true);
                                        await handleAnalysis();
                                        setIsActionLoading(false);
                                    }}
                                    className="analysis-btn"
                                    disabled={isActionLoading}
                                >
                                    {isActionLoading ? <Loader /> : 'Проанализировать снимки'}
                                </button>
                            )}
                            <button
                                onClick={async (e) => {
                                    e.stopPropagation();
                                    setIsActionLoading(true);
                                    await handleDeleteImages();
                                    setImagesVisible(false);
                                    setIsActionLoading(false);
                                }}
                                className="analysis-btn delete-btn"
                                disabled={isActionLoading}
                            >
                                {isActionLoading ? <Loader /> : 'Удалить снимки'}
                            </button>
                        </div>
                    ) : preview ? (
                        <div className="polygon-footer__actions">
                            <button
                                onClick={async (e) => {
                                    e.stopPropagation();
                                    setIsActionLoading(true);
                                    await handleSavePreviewImages();
                                    setIsActionLoading(false);
                                }}
                                className="preview-btn"
                                disabled={isActionLoading}
                            >
                                {isActionLoading ? <Loader /> : 'Сохранить снимки'}
                            </button>
                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    handleCancelPreview();
                                }}
                                className="cancel-btn"
                                disabled={isActionLoading}
                            >
                                Отмена
                            </button>
                        </div>
                    ) : (
                        <div className="polygon-footer__actions">
                            <button
                                onClick={async (e) => {
                                    e.stopPropagation();
                                    setIsActionLoading(true);
                                    await handlePreview(startDate, endDate);
                                    setIsActionLoading(false);
                                }}
                                className="preview-btn"
                                disabled={isActionLoading}
                            >
                                {isActionLoading ? <Loader /> : 'Предпросмотр снимков'}
                            </button>
                        </div>
                    )}
                </div>
            )}
        </>
    );
};

export default PolygonItem;
