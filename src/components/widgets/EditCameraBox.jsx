import React, { useState, useEffect, useContext } from 'react';
import { AppContext } from '../../context/AppContext.jsx';

export default function EditCameraBox({ box, onUpdate }) {
  const { state } = useContext(AppContext);
  const [cameras, setCameras] = useState([]);

  useEffect(() => {
    // Cameras are devices with camera feature
    state.httpClient.get('/api/v1/device', { 
      device_feature_category: 'camera'
    })
      .then(setCameras)
      .catch(console.error);
  }, [state.httpClient]);

  const updateConfig = (key, value) => {
    onUpdate({ ...box, [key]: value });
  };

  return (
    <div className="p-3">
      <div className="form-group mb-0">
        <label className="form-label">Camera Device</label>
        <select 
          className="form-control" 
          value={box.camera || ''} 
          onChange={e => updateConfig('camera', e.target.value)}
        >
          <option value="">Select a camera</option>
          {cameras.map(c => (
            <option key={c.selector} value={c.selector}>{c.name}</option>
          ))}
        </select>
      </div>
      <div className="form-group mb-0">
        <label className="form-label">Widget Title</label>
        <input 
          type="text" 
          className="form-control" 
          value={box.name || ''} 
          onChange={e => updateConfig('name', e.target.value)}
          placeholder="e.g. Living Room Camera"
        />
      </div>
    </div>
  );
}
