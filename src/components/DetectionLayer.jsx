import React from 'react';
import { Polygon, Popup } from 'react-leaflet';

const DetectionLayer = ({ detections }) => {
    const getColor = (objectTypeId) => {
        const colors = { 1: '#FF0000' };
        return colors[objectTypeId] || '#808080';
    };

    return (
        <>
            {detections.map((detection, index) => {
                const positions = detection.geometry.coordinates[0].map(([lon, lat]) => [lat, lon]);
                const color = getColor(detection.object_type.id);
                return (
                    <Polygon
                        key={index}
                        positions={positions}
                        pathOptions={{ color, fillColor: color, fillOpacity: 0.5, weight: 2 }}
                    >
                        <Popup>
                            <strong>{detection.object_type.name || 'Неизвестный объект'}</strong><br />
                            Уверенность: {detection.score ? detection.score.toFixed(2) : 'N/A'}<br />
                        </Popup>
                    </Polygon>
                );
            })}
        </>
    );
};

export default DetectionLayer;
