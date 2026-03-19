import React from 'react';

export default function SensorFeature({ feature }) {
  const renderValue = () => {
    if (feature.last_value_string) return feature.last_value_string;

    let val = feature.last_value;
    if (typeof val === 'number') {
        val = val.toFixed(1);
    }

    return (
      <span className="sensor-value">
        {val}
        <span className="sensor-unit">{feature.unit}</span>
      </span>
    );
  };

  return (
    <div className="sensor-display">
      {renderValue()}
    </div>
  );
}
