import React, { useState, useEffect, useContext } from 'react';
import { AppContext } from '../../context/AppContext.jsx';

export default function EditWeatherBox({ box, onUpdate }) {
  const { state } = useContext(AppContext);
  const [houses, setHouses] = useState([]);

  useEffect(() => {
    state.httpClient.get('/api/v1/house')
      .then(setHouses)
      .catch(console.error);
  }, [state.httpClient]);

  const toggleMode = (mode) => {
    const currentModes = box.modes || {};
    const newModes = { ...currentModes, [mode]: !currentModes[mode] };
    onUpdate({ ...box, modes: newModes });
  };

  const weatherModes = [
    { id: 'advancedWeather', label: 'Advanced Weather' },
    { id: 'hourlyForecast', label: 'Hourly Forecast' },
    { id: 'dailyForecast', label: 'Daily Forecast' }
  ];

  return (
    <div className="p-3">
      <div className="form-group mb-3">
        <label className="form-label">House</label>
        <select 
          className="form-control" 
          value={box.house || ''} 
          onChange={e => onUpdate({ ...box, house: e.target.value })}
        >
          <option value="">Select a house</option>
          {houses.map(h => (
            <option key={h.selector} value={h.selector}>{h.name}</option>
          ))}
        </select>
        <small className="text-muted">Weather will be shown for this house position.</small>
      </div>
      
      <div className="form-group mb-0">
        <label className="form-label">Display Modes</label>
        <div className="glass-card p-2">
          {weatherModes.map(m => (
            <label key={m.id} className="d-flex align-center gap-2 py-1" style={{ cursor: 'pointer' }}>
              <input 
                type="checkbox" 
                checked={!!(box.modes && box.modes[m.id])}
                onChange={() => toggleMode(m.id)}
              />
              <span style={{ fontSize: '0.85rem' }}>{m.label}</span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}
