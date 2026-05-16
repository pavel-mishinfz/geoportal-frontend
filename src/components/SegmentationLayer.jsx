import React from 'react';
import { Polygon, Tooltip } from 'react-leaflet';
import { SEGMENT_COLORS, SEGMENT_NAMES_RU } from '../constants/segmentation';

const SegmentationLayer = ({ detections }) => (
    <>
        {detections.map((segment, index) => {
            const positions = segment.geometry.coordinates[0].map(([lon, lat]) => [lat, lon]);
            const classId = segment.object_type.id;
            const color = SEGMENT_COLORS[classId] ?? '#808080';
            const name = SEGMENT_NAMES_RU[classId] ?? segment.object_type.name;
            return (
                <Polygon
                    key={index}
                    positions={positions}
                    pathOptions={{ color, fillColor: color, fillOpacity: 0.45, weight: 1 }}
                >
                    <Tooltip sticky>{name}</Tooltip>
                </Polygon>
            );
        })}
    </>
);

export default SegmentationLayer;
