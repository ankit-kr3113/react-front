import React, { useState, useEffect, useContext } from 'react';
import { AppContext } from '../../context/AppContext.jsx';

export default function MusicBox({ box }) {
  const { state } = useContext(AppContext);
  const [device, setDevice] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    const fetchDevice = async () => {
      try {
        if (!box.device) {
          if (mounted) setLoading(false);
          return;
        }
        const res = await state.httpClient.get(`/api/v1/device/${box.device}`);
        if (mounted) {
          setDevice(res);
          setLoading(false);
        }
      } catch (e) {
        console.error(e);
        if (mounted) setLoading(false);
      }
    };
    fetchDevice();
    return () => { mounted = false; };
  }, [box.device, state.httpClient]);

  const sendControl = async (featureSelector, value) => {
    if (!featureSelector) return;
    try {
      await state.httpClient.post(`/api/v1/device_feature/${featureSelector}/value`, { value });
      // Opt: Refresh state if needed
    } catch(e) {
      console.error(e);
    }
  };

  if (loading || !device) {
    return (
      <div className="card glass-card mb-4" style={{ minHeight: '120px' }}>
        <div className="card-body d-flex align-items-center justify-content-center">
          <div className="spinner"></div>
        </div>
      </div>
    );
  }

  // Find music controls
  const playFeature = device.features?.find(f => f.category === 'music' && f.type === 'play');
  const nextFeature = device.features?.find(f => f.category === 'music' && f.type === 'next');
  const prevFeature = device.features?.find(f => f.category === 'music' && f.type === 'previous');

  return (
    <div className="card glass-card mb-4">
      <div className="card-body text-center">
        <h5 className="card-title m-0 mb-3">{device.name}</h5>
        <div className="d-flex justify-content-center align-items-center gap-3">
          <button 
            className="btn btn-icon btn-light rounded-circle" 
            onClick={() => sendControl(prevFeature?.selector, 1)}
            disabled={!prevFeature}
          >
            ⏮
          </button>
          <button 
            className="btn btn-icon btn-primary rounded-circle" 
            style={{ width: '48px', height: '48px', fontSize: '1.2rem' }}
            onClick={() => sendControl(playFeature?.selector, 1)}
            disabled={!playFeature}
          >
            ⏯
          </button>
          <button 
            className="btn btn-icon btn-light rounded-circle" 
            onClick={() => sendControl(nextFeature?.selector, 1)}
            disabled={!nextFeature}
          >
            ⏭
          </button>
        </div>
      </div>
    </div>
  );
}
