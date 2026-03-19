import React from 'react';

export default function EditClockBox({ box, onUpdate }) {
  const updateConfig = (key, value) => {
    onUpdate({ ...box, [key]: value });
  };

  return (
    <div className="p-3">
      <div className="form-group">
        <label className="form-label">Display Mode</label>
        <select 
          className="form-control" 
          value={box.clock_type || 'digital'} 
          onChange={e => updateConfig('clock_type', e.target.value)}
        >
          <option value="digital">Digital (Large)</option>
          <option value="analog">Analog (Round)</option>
          <option value="simple">Simple Text</option>
        </select>
      </div>

      <div className="form-group mb-0">
        <label className="d-flex align-center gap-2" style={{ cursor: 'pointer' }}>
          <input 
            type="checkbox" 
            checked={box.clock_display_second !== false} 
            onChange={e => updateConfig('clock_display_second', e.target.checked)}
          />
          <span className="form-label mb-0">Show Date</span>
        </label>
      </div>
    </div>
  );
}
