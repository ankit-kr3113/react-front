import React, { useState, useEffect, useContext } from 'react';
import { AppContext } from '../../context/AppContext.jsx';

export default function EditDeviceAction({ action, onUpdate }) {
  const { state } = useContext(AppContext);
  const [devices, setDevices] = useState([]);

  useEffect(() => {
    state.httpClient.get('/api/v1/device')
      .then(res => setDevices(res))
      .catch(console.error);
  }, [state.httpClient]);

  return (
    <div className="action-config grid-2 gap-3 mt-3">
      <div className="form-group">
        <label className="form-label">Device Feature</label>
        <select 
          className="form-control"
          value={action.device_feature || ''}
          onChange={e => onUpdate({ device_feature: e.target.value })}
        >
          <option value="">Select a feature</option>
          {devices.map(d => (
            <optgroup key={d.selector} label={d.name}>
              {d.features?.map(f => (
                <option key={f.selector} value={f.selector}>{f.name} ({f.selector})</option>
              ))}
            </optgroup>
          ))}
        </select>
      </div>
      <div className="form-group">
        <label className="form-label">Value</label>
        <input 
          type="number" 
          className="form-control"
          value={action.value || 0}
          onChange={e => onUpdate({ value: parseFloat(e.target.value) })}
        />
      </div>
    </div>
  );
}
