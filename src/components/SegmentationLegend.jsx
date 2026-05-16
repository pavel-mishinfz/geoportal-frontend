import React from 'react';
import { SEGMENT_COLORS, SEGMENT_NAMES_RU } from '../constants/segmentation';

const SegmentationLegend = ({ detections }) => {
    if (!detections || detections.length === 0) return null;

    const presentClassIds = [...new Set(detections.map(d => d.object_type.id))].sort((a, b) => a - b);

    return (
        <div className="segmentation-legend">
            <div className="segmentation-legend__title">Классы</div>
            {presentClassIds.map(classId => (
                <div key={classId} className="segmentation-legend__item">
                    <div
                        className="segmentation-legend__color"
                        style={{ backgroundColor: SEGMENT_COLORS[classId] ?? '#808080' }}
                    />
                    <span>{SEGMENT_NAMES_RU[classId] ?? classId}</span>
                </div>
            ))}
        </div>
    );
};

export default SegmentationLegend;
