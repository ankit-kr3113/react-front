import React, { useState, useEffect, useContext } from 'react';
import { AppContext } from '../../context/AppContext.jsx';

export default function AlarmBox({ box }) {
  const { state } = useContext(AppContext);
  const [house, setHouse] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    const fetchHouse = async () => {
      try {
        const res = await state.httpClient.get(`/api/v1/house/${box.house}`);
        if (mounted) {
          setHouse(res);
          setLoading(false);
        }
      } catch (e) {
        console.error(e);
        if (mounted) setLoading(false);
      }
    };
    if (box.house) {
      fetchHouse();
    } else {
      setLoading(false);
    }
    return () => { mounted = false; };
  }, [box.house, state.httpClient]);

  const toggleAlarm = async (action) => {
    try {
      setLoading(true);
      await state.httpClient.post(`/api/v1/house/${box.house}/${action}`);
      // Refresh state
      const res = await state.httpClient.get(`/api/v1/house/${box.house}`);
      setHouse(res);
      setLoading(false);
    } catch(e) {
      console.error(e);
      setLoading(false);
    }
  };

  if (loading && !house) {
    return (
      <div className="card glass-card mb-4" style={{ minHeight: '120px' }}>
        <div className="card-body d-flex align-items-center justify-content-center">
          <div className="spinner"></div>
        </div>
      </div>
    );
  }

  // Preact maps alarm control to `action` POST endpoint. 
  // actions are 'arm', 'disarm', 'partial_arm' etc.

  return (
    <div className="card glass-card mb-4">
      <div className="card-header border-0 d-flex justify-content-between align-items-center">
        <h3 className="card-title m-0">Alarm: {house?.name || 'Unknown House'}</h3>
      </div>
      <div className="card-body pt-0">
        <div className="d-flex justify-content-around mt-3">
          <button className="btn btn-outline-danger" onClick={() => toggleAlarm('arm')} disabled={loading} title="Arm">
            🔒 Arm
          </button>
          <button className="btn btn-outline-warning" onClick={() => toggleAlarm('partial_arm')} disabled={loading} title="Partial">
            🏠 Partial
          </button>
          <button className="btn btn-outline-success" onClick={() => toggleAlarm('disarm')} disabled={loading} title="Disarm">
            🔓 Disarm
          </button>
        </div>
      </div>
    </div>
  );
}
