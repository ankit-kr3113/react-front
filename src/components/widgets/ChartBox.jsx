import React, { useState, useEffect, useContext } from 'react';
import { AppContext } from '../../context/AppContext.jsx';

export default function ChartBox({ box }) {
  const { state } = useContext(AppContext);
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (box.config && box.config.device_feature) {
      setLoading(true);
      state.httpClient.get('/api/v1/device_feature/aggregated_states', {
        device_features: box.config.device_feature,
        interval: box.config.period === '1h' ? 60 : 1440, // simplified mapping
        max_states: 30
      })
      .then(res => {
        if (res && res[0] && res[0].values) {
          setData(res[0].values);
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [box.config?.device_feature, box.config?.period, state.httpClient]);

  if (!box.config) return <div className="p-4 t-center text-muted">Widget unconfigured</div>;

  if (loading) return <div className="p-4 t-center text-muted spinner-sm"></div>;
  if (!box.config.device_feature) return <div className="p-4 t-center text-muted">No feature selected</div>;
  if (data.length === 0) return <div className="p-4 t-center text-muted">No data available</div>;

  // Simple SVG Sparkline
  const values = data.map(d => d.value);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const height = 60;
  const width = 300;
  
  const points = data.map((d, i) => {
    const x = (i / (data.length - 1)) * width;
    const y = height - ((d.value - min) / range) * height;
    return `${x},${y}`;
  }).join(' ');

  return (
    <div className="chart-box p-3">
      {box.config.name && (
        <div className="mb-2" style={{ fontWeight: '600', fontSize: '0.9rem' }}>
          {box.config.name}
        </div>
      )}
      <div className="d-flex align-baseline gap-2 mb-3">
        <div style={{ fontSize: '1.5rem', fontWeight: '700' }}>
          {data[data.length - 1]?.value.toFixed(1)}
        </div>
        <div className="text-muted" style={{ fontSize: '0.8rem' }}>
          Latest Value
        </div>
      </div>
      <div style={{ height: `${height}px`, width: '100%', overflow: 'hidden' }}>
        <svg width="100%" height="100%" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none">
          <defs>
            <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--primary-color)" stopOpacity="0.5" />
              <stop offset="100%" stopColor="var(--primary-color)" stopOpacity="0" />
            </linearGradient>
          </defs>
          <polyline
            fill="none"
            stroke="var(--primary-color)"
            strokeWidth="2"
            strokeLinejoin="round"
            points={points}
          />
          <path
            fill="url(#chartGradient)"
            d={`M 0 ${height} ${points} L ${width} ${height} Z`}
          />
        </svg>
      </div>
    </div>
  );
}
