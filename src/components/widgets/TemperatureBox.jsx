import React, { useState, useEffect, useContext } from 'react';
import { AppContext } from '../../context/AppContext.jsx';

const DEFAULT_VALUE_TEMPERATURE = {
  MINIMUM: 0,
  MAXIMUM: 40
};

export default function TemperatureBox({ box }) {
  const { state } = useContext(AppContext);
  const [room, setRoom] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    const fetchTemperature = async () => {
      try {
        const res = await state.httpClient.get(`/api/v1/room/${box.room}`, { expand: 'temperature,devices' });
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
      fetchTemperature();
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

  const tempObj = room && room.temperature ? room.temperature : null;
  const tempValue = tempObj ? tempObj.temperature : null;
  const unit = tempObj ? tempObj.unit : '°C';
  
  const use_custom = box.temperature_use_custom_value;
  let tempMin = use_custom ? box.temperature_min : DEFAULT_VALUE_TEMPERATURE.MINIMUM;
  let tempMax = use_custom ? box.temperature_max : DEFAULT_VALUE_TEMPERATURE.MAXIMUM;
  
  if (isNaN(tempMin)) tempMin = DEFAULT_VALUE_TEMPERATURE.MINIMUM;
  if (isNaN(tempMax)) tempMax = DEFAULT_VALUE_TEMPERATURE.MAXIMUM;

  let stampColor = 'bg-warning text-dark';
  if (tempValue !== null) {
    if (tempValue >= tempMin && tempValue <= tempMax) stampColor = 'bg-green text-white';
    else if (tempValue < tempMin) stampColor = 'bg-blue text-white';
    else if (tempValue > tempMax) stampColor = 'bg-red text-white';
  }

  return (
    <div className="card glass-card mb-4 p-3">
      <div className="d-flex align-items-center">
        <span className={`stamp stamp-md rounded px-2 py-1 mr-3 ${stampColor}`} style={{marginRight: '1rem'}}>
          <i className="fe fe-thermometer"></i>
        </span>
        <div className="text-start">
          <h4 className="m-0 fw-bold">
            {tempValue !== null ? `${Number(tempValue).toFixed(1)} ${unit}` : 'N/A'}
          </h4>
          <small className="text-muted">{box.name || (room ? room.name : '')}</small>
        </div>
      </div>
    </div>
  );
}
