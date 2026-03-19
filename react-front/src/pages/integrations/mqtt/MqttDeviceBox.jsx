import React, { useState } from 'react';
import MqttDeviceForm from './MqttDeviceForm';
import { RequestStatus } from '../../../utils/consts';

const MqttDeviceBox = ({ 
  device, 
  deviceIndex, 
  houses, 
  updateDeviceProperty, 
  saveDevice, 
  deleteDevice,
  user 
}) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSave = async () => {
    setLoading(true);
    setError(null);
    try {
      await saveDevice(device, deviceIndex);
    } catch (e) {
      setError('Failed to save device.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm(`Are you sure you want to delete ${device.name || 'this device'}?`)) return;
    setLoading(true);
    setError(null);
    try {
      await deleteDevice(device, deviceIndex);
    } catch (e) {
      setError('Failed to delete device.');
    } finally {
      setLoading(false);
    }
  };

  let mostRecentValueAt = null;
  if (device.features) {
    device.features.forEach(feature => {
      if (feature.last_value_changed && (!mostRecentValueAt || new Date(feature.last_value_changed) > mostRecentValueAt)) {
        mostRecentValueAt = new Date(feature.last_value_changed);
      }
    });
  }

  return (
    <div className="col-md-6 mb-4">
      <div className={`card glass-card h-100 ${loading ? 'loading' : ''}`}>
        <div className="card-header p-3 d-flex justify-between align-center">
          <h4 className="card-title m-0" style={{ fontSize: '1rem', fontWeight: 600 }}>
            {device.name || 'Unnamed Device'}
          </h4>
          {device.features?.some(f => f.category === 'battery') && (
            <div className="d-flex align-center gap-1 small opacity-70">
              <i className="fe fe-battery" />
              {device.features.find(f => f.category === 'battery')?.last_value}%
            </div>
          )}
        </div>
        <div className="card-body p-4">
          {error && <div className="alert alert-danger p-2 mb-3 small">{error}</div>}
          
          <MqttDeviceForm 
            device={device}
            deviceIndex={deviceIndex}
            houses={houses}
            updateDeviceProperty={updateDeviceProperty}
            mostRecentValueAt={mostRecentValueAt}
            user={user}
          />

          <div className="d-flex gap-2 mt-4 pt-3 border-top border-white-10">
            <button onClick={handleSave} className="btn btn-sm btn-success" disabled={loading}>
              {loading ? 'Saving...' : 'Save'}
            </button>
            <button onClick={handleDelete} className="btn btn-sm btn-danger" disabled={loading}>
              Delete
            </button>
            <a href={`/dashboard/integration/device/mqtt/edit/${device.selector}`} className="btn btn-sm btn-outline-white-20 ml-auto">
              Edit 🛠️
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MqttDeviceBox;
