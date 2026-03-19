import React from 'react';

export default function SensorFeature({ feature }) {
  const renderValue = () => {
    if (feature.last_value_string) return feature.last_value_string;
    
    let val = feature.last_value;
    if (typeof val === 'number') {
        val = val.toFixed(1);
    }
    
    return (
      <span style={{ fontWeight: '600', color: 'var(--primary-color)' }}>
        {val}
        <span style={{ fontSize: '0.8em', marginLeft: '2px', opacity: 0.8 }}>{feature.unit}</span>
      </span>
    );
  };

  return (
    <div style={{ textAlign: 'right', fontSize: '0.9rem' }}>
      {renderValue()}
    </div>
  );
}
