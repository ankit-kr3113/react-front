import React, { useContext, useState } from 'react';
import { AppContext } from '../../../context/AppContext.jsx';

export default function BinaryFeature({ feature }) {
  const { state } = useContext(AppContext);
  const [loading, setLoading] = useState(false);

  const toggle = async () => {
    setLoading(true);
    try {
      const newValue = feature.last_value === 1 ? 0 : 1;
      await state.httpClient.post(`/api/v1/device_feature/${feature.selector}/value`, {
        value: newValue
      });
      // WebSocket will handle state update back
    } catch (e) {
      console.error('Failed to toggle device', e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <label className="toggle-switch">
      <input 
        type="checkbox" 
        checked={feature.last_value === 1} 
        onChange={toggle}
        disabled={loading}
      />
      <span className="toggle-slider"></span>
    </label>
  );
}
