import React from 'react';

const WIDGET_TYPES = [
  { type: 'weather', label: 'Weather', icon: '🌤️' },
  { type: 'camera', label: 'Camera', icon: '📷' },
  { type: 'devices-in-room', label: 'Devices in Room', icon: '🏠' },
  { type: 'devices', label: 'Selected Devices', icon: '🔌' },
  { type: 'scene', label: 'Scenes', icon: '🎬' },
  { type: 'clock', label: 'Clock', icon: '🕒' },
  { type: 'chart', label: 'Chart', icon: '📈' }
];

export default function SelectBoxType({ onSelect }) {
  return (
    <div className="select-box-type p-3">
      <h4 className="mb-3" style={{ fontSize: '0.9rem' }}>Choose Widget Type</h4>
      <div className="grid-2 gap-2">
        {WIDGET_TYPES.map(widget => (
          <button 
            key={widget.type} 
            className="btn btn-outline btn-sm d-flex flex-column align-center p-3"
            onClick={() => onSelect(widget.type)}
            style={{ height: 'auto', gap: '8px' }}
          >
            <span style={{ fontSize: '1.5rem' }}>{widget.icon}</span>
            <span>{widget.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
