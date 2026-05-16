import React, { useRef } from 'react';
import { MapContainer, TileLayer, Polygon, Marker, ImageOverlay, LayersControl, useMapEvents } from 'react-leaflet';
import { divIcon } from 'leaflet';
import 'leaflet/dist/leaflet.css';
import SegmentationLayer from './SegmentationLayer';
import SegmentationLegend from './SegmentationLegend';

const vertexIcon = divIcon({
    className: '',
    html: '<div style="width:20px;height:20px;border-radius:50%;background:#666666;border:2px solid #fff;cursor:pointer;"></div>',
    iconSize: [20, 20],
    iconAnchor: [10, 10],
});

const MapClickHandler = ({ onMapClick, timerRef }) => {
    useMapEvents({
        click: (e) => {
            clearTimeout(timerRef.current);
            timerRef.current = setTimeout(() => {
                onMapClick([e.latlng.lat, e.latlng.lng]);
            }, 200);
        },
        dblclick: () => {
            clearTimeout(timerRef.current);
        },
    });
    return null;
};

const MapComponent = ({
    polygonCoordinates,
    selectedPolygonCoords,
    isAddingPolygon,
    isEditing,
    handleMapClick,
    handlePlacemarkDrag,
    handlePlacemarkDblClick,
    setIsSidebarOpen,
    detections,
    imageOverlays,
}) => {
    const clickTimerRef = useRef(null);

    return (
        <div style={{ position: 'relative' }}>
            <MapContainer
                center={[54.187433, 45.183938]}
                zoom={9}
                style={{ width: '100vw', height: '100vh' }}
                doubleClickZoom={false}
            >
                <LayersControl position="topright">
                    <LayersControl.BaseLayer name="Карта">
                        <TileLayer
                            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                        />
                    </LayersControl.BaseLayer>
                    <LayersControl.BaseLayer checked name="Спутник">
                        <TileLayer
                            url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
                            attribution="Esri"
                        />
                    </LayersControl.BaseLayer>
                </LayersControl>

                <MapClickHandler onMapClick={handleMapClick} timerRef={clickTimerRef} />

                {imageOverlays && imageOverlays.map(overlay => (
                    <ImageOverlay
                        key={overlay.image_id}
                        url={overlay.blob_url}
                        bounds={[
                            [overlay.bounds.min_lat, overlay.bounds.min_lon],
                            [overlay.bounds.max_lat, overlay.bounds.max_lon],
                        ]}
                        opacity={0.85}
                    />
                ))}

                {polygonCoordinates && polygonCoordinates.length > 0 && (
                    <>
                        <Polygon
                            positions={polygonCoordinates}
                            pathOptions={{ color: '#000000', fillColor: '#666666', fillOpacity: 0.5, weight: 3 }}
                        />
                        {polygonCoordinates.map((coords, index) => (
                            <Marker
                                key={index}
                                position={coords}
                                icon={vertexIcon}
                                draggable={isAddingPolygon || isEditing}
                                eventHandlers={{
                                    click: (e) => {
                                        e.originalEvent.stopPropagation();
                                    },
                                    drag: (e) => handlePlacemarkDrag(index, [e.latlng.lat, e.latlng.lng]),
                                    dragend: (e) => {
                                        const ll = e.target.getLatLng();
                                        handlePlacemarkDrag(index, [ll.lat, ll.lng]);
                                    },
                                    dblclick: (e) => {
                                        e.originalEvent.stopPropagation();
                                        clearTimeout(clickTimerRef.current);
                                        handlePlacemarkDblClick(index);
                                    },
                                }}
                            />
                        ))}
                    </>
                )}

                {selectedPolygonCoords && selectedPolygonCoords.length > 0 && (
                    <>
                        <Polygon
                            positions={selectedPolygonCoords}
                            pathOptions={{ color: '#000000', fillColor: '#666666', fillOpacity: 0.5, weight: 3 }}
                        />
                        {selectedPolygonCoords.map((coords, index) => (
                            <Marker
                                key={`selected-${index}`}
                                position={coords}
                                icon={vertexIcon}
                                draggable={false}
                            />
                        ))}
                    </>
                )}

                <SegmentationLayer detections={detections} />
            </MapContainer>

            <button className="sidebar-toggle-btn" onClick={() => setIsSidebarOpen(true)}>
                Мои полигоны
            </button>
            <SegmentationLegend detections={detections} />
        </div>
    );
};

export default MapComponent;
