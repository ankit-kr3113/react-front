import React from 'react';

export default function EditDelayAction({ action, onUpdate }) {
  const units = [
    { value: 'seconds', label: 'Seconds' },
    { value: 'minutes', label: 'Minutes' },
    { value: 'hours', label: 'Hours' }
  ];

  return (
    <div className="action-config grid-2 gap-3 mt-3">
      <div className="form-group">
        <label className="form-label">Duration</label>
        <input 
          type="number" 
          className="form-control"
          value={action.value || 1}
          onChange={e => onUpdate({ value: parseInt(e.target.value) })}
        />
      </div>
      <div className="form-group">
        <label className="form-label">Unit</label>
        <select 
          className="form-control"
          value={action.unit || 'seconds'}
          onChange={e => onUpdate({ unit: e.target.value })}
        >
          {units.map(u => (
            <option key={u.value} value={u.value}>{u.label}</option>
          ))}
        </select>
      </div>
    </div>
  );
}
