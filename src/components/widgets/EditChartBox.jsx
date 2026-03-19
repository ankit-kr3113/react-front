import React, { useState, useEffect, useContext } from 'react';
import { AppContext } from '../../context/AppContext.jsx';

export default function EditChartBox({ box, onUpdate }) {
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

  const chartTypes = [
    { value: 'line', label: 'Line' },
    { value: 'area', label: 'Area' },
    { value: 'bar', label: 'Bar' },
    { value: 'stepline', label: 'Step Line' },
    { value: 'timeline', label: 'Timeline' }
  ];

  const intervals = [
    { value: 'last-hour', label: 'Last Hour' },
    { value: 'last-twelve-hours', label: 'Last 12 Hours' },
    { value: 'last-day', label: 'Last Day' },
    { value: 'last-week', label: 'Last 7 Days' },
    { value: 'last-month', label: 'Last 30 Days' }
  ];

  return (
    <div className="p-3">
      <div className="form-group mb-3">
        <label className="form-label">Widget Title</label>
        <input 
          type="text" 
          className="form-control" 
          value={box.title || ''} 
          onChange={e => updateConfig('title', e.target.value)}
          placeholder="e.g. Temperature History"
        />
      </div>

      <div className="form-group mb-3">
        <label className="form-label">Chart Type</label>
        <select 
          className="form-control" 
          value={box.chart_type || 'line'} 
          onChange={e => updateConfig('chart_type', e.target.value)}
        >
          {chartTypes.map(t => (
            <option key={t.value} value={t.value}>{t.label}</option>
          ))}
        </select>
      </div>

      <div className="form-group mb-3">
        <label className="form-label">Data Source (Feature)</label>
        <select 
          className="form-control" 
          value={box.device_feature || ''} 
          onChange={e => updateConfig('device_feature', e.target.value)}
        >
          <option value="">Select a feature</option>
          {devices.map(device => (
            <optgroup key={device.selector} label={device.name}>
              {device.features?.filter(f => !f.read_only || f.type === 'sensor').map(f => (
                <option key={f.selector} value={f.selector}>{f.name}</option>
              ))}
            </optgroup>
          ))}
        </select>
      </div>

      <div className="form-group mb-0">
        <label className="form-label">Default Period</label>
        <select 
          className="form-control" 
          value={box.interval || 'last-day'} 
          onChange={e => updateConfig('interval', e.target.value)}
        >
          {intervals.map(i => (
            <option key={i.value} value={i.value}>{i.label}</option>
          ))}
        </select>
      </div>
    </div>
  );
}
