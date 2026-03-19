import React, { useState, useEffect, useContext } from 'react';
import { AppContext } from '../../context/AppContext.jsx';

export default function EditDevices({ box, onUpdate }) {
  const { state } = useContext(AppContext);
  const [devices, setDevices] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    state.httpClient.get('/api/v1/device')
      .then(setDevices)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [state.httpClient]);

  const updateConfig = (key, value) => {
    onUpdate({ ...box, [key]: value });
  };

  const toggleFeature = (selector) => {
    const currentFeatures = box.device_features || [];
    let newFeatures;
    if (currentFeatures.includes(selector)) {
      newFeatures = currentFeatures.filter(s => s !== selector);
    } else {
      newFeatures = [...currentFeatures, selector];
    }
    updateConfig('device_features', newFeatures);
  };

  return (
    <div className="p-3">
      {loading && <div className="spinner-sm"></div>}
      
      <div className="form-group mb-3">
        <label className="form-label">Widget Title</label>
        <input 
          type="text" 
          className="form-control" 
          value={box.name || ''} 
          onChange={e => updateConfig('name', e.target.value)}
          placeholder="e.g. My Devices"
        />
      </div>

      <div className="form-group mb-0">
        <label className="form-label">Select Devices to Display</label>
        <div className="features-checklist glass-card p-2" style={{ maxHeight: '300px', overflowY: 'auto' }}>
          {devices.map(device => (
            <div key={device.selector} className="mb-2">
              <div style={{ fontWeight: '600', fontSize: '0.85rem', color: 'var(--primary-color)' }}>{device.name}</div>
              {device.features?.map(f => (
                <label key={f.selector} className="d-flex align-center gap-2 py-1 ml-2" style={{ cursor: 'pointer' }}>
                  <input 
                    type="checkbox" 
                    checked={(box.device_features || []).includes(f.selector)}
                    onChange={() => toggleFeature(f.selector)}
                  />
                  <span style={{ fontSize: '0.8rem' }}>{f.name}</span>
                </label>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
