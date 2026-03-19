import React, { useState, useEffect, useContext } from 'react';
import { AppContext } from '../../context/AppContext.jsx';

export default function EditDeviceStateTrigger({ trigger, onUpdate }) {
  const { state } = useContext(AppContext);
  const [devices, setDevices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    state.httpClient.get('/api/v1/device')
      .then(res => setDevices(res))
      .catch(console.error)
      .finally(() => setLoading(true));
  }, [state.httpClient]);

  return (
    <div className="trigger-config grid-2 gap-3 mt-3">
      <div className="form-group">
        <label className="form-label">Device Feature</label>
        <select 
          className="form-control"
          value={trigger.device_feature || ''}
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
        <label className="form-label">Operator</label>
        <select 
          className="form-control"
          value={trigger.operator || '='}
          onChange={e => onUpdate({ operator: e.target.value })}
        >
          <option value="=">=</option>
          <option value="!=">!=</option>
          <option value=">">&gt;</option>
          <option value=">=">&gt;=</option>
          <option value="<">&lt;</option>
          <option value="<=">&lt;=</option>
        </select>
      </div>
      <div className="form-group">
        <label className="form-label">Value</label>
        <input 
          type="number" 
          className="form-control"
          value={trigger.value || 0}
          onChange={e => onUpdate({ value: parseFloat(e.target.value) })}
        />
      </div>
    </div>
  );
}
