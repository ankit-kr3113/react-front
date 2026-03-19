import React, { useState, useEffect } from 'react';
import DeviceFeatures from '../../../components/device/view/DeviceFeatures';
import dayjs from 'dayjs';

const MqttDeviceForm = ({ 
  device, 
  deviceIndex, 
  houses, 
  updateDeviceProperty, 
  mostRecentValueAt,
  user,
  hideFeatures = false 
}) => {
  return (
    <div className="mqtt-device-form">
      <div className="form-group mb-3">
        <label className="form-label small text-uppercase tracking-wider opacity-60 mb-1" style={{ fontSize: '0.7rem' }}>Device Name</label>
        <input
          type="text"
          value={device.name || ''}
          onChange={(e) => updateDeviceProperty(deviceIndex, 'name', e.target.value)}
          className="form-control glass-input"
          placeholder="e.g. My MQTT Sensor"
        />
      </div>

      <div className="form-group mb-3">
        <label className="form-label small text-uppercase tracking-wider opacity-60 mb-1" style={{ fontSize: '0.7rem' }}>External ID / MQTT Topic</label>
        <input
          type="text"
          value={device.external_id || ''}
          onChange={(e) => updateDeviceProperty(deviceIndex, 'external_id', e.target.value)}
          className="form-control glass-input"
          placeholder="mqtt:topic"
          disabled={!!device.created_at}
        />
      </div>

      <div className="form-group mb-3">
        <label className="form-label small text-uppercase tracking-wider opacity-60 mb-1" style={{ fontSize: '0.7rem' }}>Room</label>
        <select 
          className="form-control glass-input"
          value={device.room_id || ''}
          onChange={(e) => updateDeviceProperty(deviceIndex, 'room_id', e.target.value)}
        >
          <option value="">Select a room</option>
          {houses && houses.map(house => (
            <optgroup key={house.id} label={house.name}>
              {house.rooms.map(room => (
                <option key={room.id} value={room.id}>{room.name}</option>
              ))}
            </optgroup>
          ))}
        </select>
      </div>

      {!hideFeatures && (
        <div className="form-group mb-3">
          <label className="form-label small text-uppercase tracking-wider opacity-60 mb-1" style={{ fontSize: '0.7rem' }}>Features</label>
          <DeviceFeatures features={device.features} />
          <div className="mt-3 small text-muted">
            {mostRecentValueAt ? (
              <span>Last value received: <strong>{dayjs(mostRecentValueAt).fromNow()}</strong></span>
            ) : (
              <span>No value received yet.</span>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default MqttDeviceForm;
