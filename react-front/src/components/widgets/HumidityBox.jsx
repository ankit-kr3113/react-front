import React, { useState, useEffect, useContext } from 'react';
import { AppContext } from '../../context/AppContext.jsx';

const DEFAULT_VALUE_HUMIDITY = {
  MINIMUM: 0,
  MAXIMUM: 100
};

export default function HumidityBox({ box }) {
  const { state } = useContext(AppContext);
  const [room, setRoom] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    const fetchHumidity = async () => {
      try {
        const res = await state.httpClient.get(`/api/v1/room/${box.room}`, { expand: 'humidity,devices' });
        if (mounted) {
          setRoom(res);
          setLoading(false);
        }
      } catch (e) {
        console.error(e);
        if (mounted) setLoading(false);
      }
    };
    if (box.room) {
      fetchHumidity();
    } else {
      setLoading(false);
    }
    return () => { mounted = false; };
  }, [box.room, state.httpClient]);

  if (loading) {
    return (
      <div className="card glass-card mb-4" style={{ minHeight: '120px' }}>
        <div className="card-body d-flex align-items-center justify-content-center">
          <div className="spinner"></div>
        </div>
      </div>
    );
  }

  const humObj = room && room.humidity ? room.humidity : null;
  const humValue = humObj ? humObj.humidity : null;
  
  const use_custom = box.humidity_use_custom_value;
  let humMin = use_custom ? box.humidity_min : DEFAULT_VALUE_HUMIDITY.MINIMUM;
  let humMax = use_custom ? box.humidity_max : DEFAULT_VALUE_HUMIDITY.MAXIMUM;
  
  if (isNaN(humMin)) humMin = DEFAULT_VALUE_HUMIDITY.MINIMUM;
  if (isNaN(humMax)) humMax = DEFAULT_VALUE_HUMIDITY.MAXIMUM;

  let stampColor = 'bg-warning text-dark';
  if (humValue !== null) {
    if (humValue >= humMin && humValue <= humMax) stampColor = 'bg-green text-white';
    else if (humValue < humMin) stampColor = 'bg-yellow text-dark';
    else if (humValue > humMax) stampColor = 'bg-blue text-white';
  }

  return (
    <div className="card glass-card mb-4 p-3">
      <div className="d-flex align-items-center">
        <span className={`stamp stamp-md rounded px-2 py-1 mr-3 ${stampColor}`} style={{marginRight: '1rem'}}>
          <i className="fe fe-droplet"></i>
        </span>
        <div className="text-start">
          <h4 className="m-0 fw-bold">
            {humValue !== null ? `${Math.round(humValue)}%` : 'N/A'}
          </h4>
          <small className="text-muted">{box.name || (room ? room.name : '')}</small>
        </div>
      </div>
    </div>
  );
}
