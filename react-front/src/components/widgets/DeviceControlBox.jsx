import React, { useState, useEffect, useContext, useCallback } from 'react';
import { AppContext } from '../../context/AppContext.jsx';
import BinaryFeature from './device-features/BinaryFeature.jsx';
import SensorFeature from './device-features/SensorFeature.jsx';

export default function DeviceControlBox({ box }) {
  const { state } = useContext(AppContext);
  const [deviceFeatures, setDeviceFeatures] = useState([]);
  const [loading, setLoading] = useState(true);
  const [roomName, setRoomName] = useState(box.name);

  const fetchFeatures = useCallback(async () => {
    if (!box) return;
    try {
      setLoading(true);
      let features = [];
      
      if (box.type === 'devices-in-room') {
        const room = await state.httpClient.get(`/api/v1/room/${box.room}`);
        setRoomName(room.name);
        // In Preact it seems to fetch devices for the room or specific features
        // Let's assume we fetch all features for the room if not specified
        const devices = await state.httpClient.get('/api/v1/device', { room: box.room });
        devices.forEach(d => {
          d.features.forEach(f => features.push({ ...f, device: d }));
        });
      } else {
        // devices box with specific feature selectors
        const selectors = box.device_features || [];
        if (selectors.length > 0) {
          const devices = await state.httpClient.get('/api/v1/device', {
            device_feature_selectors: selectors.join(',')
          });
          devices.forEach(d => {
            d.features.forEach(f => {
              if (selectors.includes(f.selector)) {
                features.push({ ...f, device: d });
              }
            });
          });
          // Sort by selector order in box
          features.sort((a, b) => selectors.indexOf(a.selector) - selectors.indexOf(b.selector));
          
          // Apply custom labels if any
          if (box.device_feature_names) {
            features.forEach((f, i) => {
              if (box.device_feature_names[i]) f.custom_label = box.device_feature_names[i];
            });
          }
        }
      }
      
      setDeviceFeatures(features);
    } catch (e) {
      console.error('Failed to fetch device features', e);
    } finally {
      setLoading(false);
    }
  }, [box, state.httpClient]);

  useEffect(() => {
    fetchFeatures();
  }, [fetchFeatures]);

  useEffect(() => {
    const handleUpdate = (payload) => {
      setDeviceFeatures(prev => prev.map(f => {
        if (f.selector === payload.device_feature_selector) {
          return { ...f, last_value: payload.last_value, last_value_changed: payload.last_value_changed };
        }
        return f;
      }));
    };

    const handleStringUpdate = (payload) => {
        setDeviceFeatures(prev => prev.map(f => {
          if (f.selector === payload.device_feature) {
            return { ...f, last_value_string: payload.last_value_string, last_value_changed: payload.last_value_changed };
          }
          return f;
        }));
      };

    state.session.dispatcher.addListener('device.new-state', handleUpdate);
    state.session.dispatcher.addListener('device.new-string-state', handleStringUpdate);
    state.session.dispatcher.addListener('websocket.connected', ({ connected }) => {
      if (connected) fetchFeatures();
    });

    return () => {
      state.session.dispatcher.removeListener('device.new-state', handleUpdate);
      state.session.dispatcher.removeListener('device.new-string-state', handleStringUpdate);
    };
  }, [state.session.dispatcher, fetchFeatures]);

  return (
    <div className="dashboard-box glass-card">
      <div className="box-title">{roomName || 'Devices'}</div>
      
      {loading ? (
        <div className="spinner-wrapper"><div className="spinner" style={{ width: '20px', height: '20px' }}></div></div>
      ) : (
        <div className="device-list">
          {deviceFeatures.map((feature) => (
            <DeviceFeatureRow key={feature.selector} feature={feature} />
          ))}
          {deviceFeatures.length === 0 && <p className="text-muted text-center py-2" style={{ fontSize: '0.8rem' }}>No devices found</p>}
        </div>
      )}
    </div>
  );
}

function DeviceFeatureRow({ feature }) {
  const isBinary = (feature.type === 'binary' && !feature.read_only);
  
  return (
    <div className="device-feature-row d-flex justify-content-between align-items-center py-2 border-bottom">
      <div className="d-flex flex-column">
        <div className="feature-name">{feature.custom_label || feature.name}</div>
        <div className="text-muted" style={{ fontSize: '0.75rem' }}>{feature.device?.name}</div>
      </div>
      
      <div className="d-flex align-center">
        {feature.read_only ? (
          <SensorFeature feature={feature} />
        ) : isBinary ? (
          <BinaryFeature feature={feature} />
        ) : (
          <div className="text-muted" style={{ fontSize: '0.8rem' }}>{feature.last_value}</div>
        )}
      </div>
    </div>
  );
}
