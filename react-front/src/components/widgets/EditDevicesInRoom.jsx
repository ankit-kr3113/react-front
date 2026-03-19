import React, { useState, useEffect, useContext } from 'react';
import { AppContext } from '../../context/AppContext.jsx';

export default function EditDevicesInRoom({ box, onUpdate }) {
  const { state } = useContext(AppContext);
  const [houses, setHouses] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [selectedHouse, setSelectedHouse] = useState('');
  const [deviceFeatures, setDeviceFeatures] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    state.httpClient.get('/api/v1/house')
      .then(setHouses)
      .catch(console.error);
  }, [state.httpClient]);

  useEffect(() => {
    if (selectedHouse) {
      state.httpClient.get(`/api/v1/house/${selectedHouse}`)
        .then(res => setRooms(res.rooms))
        .catch(console.error);
    } else {
      setRooms([]);
    }
  }, [selectedHouse, state.httpClient]);

  useEffect(() => {
    if (box.room) {
      setLoading(true);
      state.httpClient.get(`/api/v1/room/${box.room}`, { expand: 'devices' })
        .then(res => {
          const features = [];
          res.devices?.forEach(device => {
            device.features?.forEach(feature => {
              features.push({ ...feature, deviceName: device.name });
            });
          });
          setDeviceFeatures(features);
        })
        .catch(console.error)
        .finally(() => setLoading(false));
    } else {
      setDeviceFeatures([]);
    }
  }, [box.room, state.httpClient]);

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
      <div className="form-group mb-3">
        <label className="form-label">Widget Title</label>
        <input 
          type="text" 
          className="form-control" 
          value={box.name || ''} 
          onChange={e => updateConfig('name', e.target.value)}
          placeholder="e.g. My Room Devices"
        />
      </div>

      <div className="form-group mb-3">
        <label className="form-label">House</label>
        <select 
          className="form-control" 
          value={selectedHouse} 
          onChange={e => setSelectedHouse(e.target.value)}
        >
          <option value="">Select a house</option>
          {houses.map(h => (
            <option key={h.selector} value={h.selector}>{h.name}</option>
          ))}
        </select>
      </div>

      <div className="form-group">
        <label className="form-label">Room</label>
        <select 
          className="form-control" 
          value={box.room || ''} 
          onChange={e => updateConfig('room', e.target.value)}
          disabled={!selectedHouse}
        >
          <option value="">Select a room</option>
          {rooms.map(r => (
            <option key={r.selector} value={r.selector}>{r.name}</option>
          ))}
        </select>
      </div>

      {loading && <div className="spinner-sm"></div>}

      {deviceFeatures.length > 0 && (
        <div className="form-group mb-0">
          <label className="form-label">Device Features to Display</label>
          <div className="features-checklist glass-card p-2" style={{ maxHeight: '200px', overflowY: 'auto' }}>
            {deviceFeatures.map(f => (
              <label key={f.selector} className="d-flex align-center gap-2 py-1" style={{ cursor: 'pointer' }}>
                <input 
                  type="checkbox" 
                  checked={(box.device_features || []).includes(f.selector)}
                  onChange={() => toggleFeature(f.selector)}
                />
                <span style={{ fontSize: '0.85rem' }}>
                  {f.deviceName} - {f.name}
                </span>
              </label>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
