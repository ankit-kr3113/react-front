import React, { useState, useEffect, useContext, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { AppContext } from '../../../context/AppContext.jsx';
import MqttDeviceBox from './MqttDeviceBox';
import CheckMqttPanel from './CheckMqttPanel';
import { RequestStatus } from '../../../utils/consts';

export default function MqttDevices() {
  const { state } = useContext(AppContext);
  const { httpClient } = state;

  const [search, setSearch] = useState('');
  const [orderDir, setOrderDir] = useState('asc');
  const [mqttDevices, setMqttDevices] = useState([]);
  const [houses, setHouses] = useState([]);
  const [loading, setLoading] = useState(true);

  const getMqttDevices = useCallback(async () => {
    try {
      setLoading(true);
      const options = { order_dir: orderDir };
      if (search) options.search = search;
      const devices = await httpClient.get('/api/v1/service/mqtt/device', options);
      setMqttDevices(devices);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [httpClient, orderDir, search]);

  const getHouses = useCallback(async () => {
    try {
      const res = await httpClient.get('/api/v1/house', { expand: 'rooms' });
      setHouses(res);
    } catch (e) {
      console.error(e);
    }
  }, [httpClient]);

  useEffect(() => {
    getMqttDevices();
    getHouses();
  }, [getMqttDevices, getHouses]);

  const updateDeviceProperty = (index, property, value) => {
    const newDevices = [...mqttDevices];
    newDevices[index] = { ...newDevices[index], [property]: value };
    setMqttDevices(newDevices);
  };

  const saveDevice = async (device) => {
    await httpClient.post('/api/v1/device', device);
    getMqttDevices();
  };

  const deleteDevice = async (device) => {
    await httpClient.delete(`/api/v1/device/${device.selector}`);
    getMqttDevices();
  };

  return (
    <div className="animate-fade-in">
      <div className="card glass-card mb-4 mt-2">
        <div className="card-header p-4 d-flex justify-between align-center">
          <h3 className="card-title m-0">MQTT Devices</h3>
          <div className="d-flex gap-2">
            <select 
              className="form-control glass-input w-auto p-1 px-3" 
              value={orderDir}
              onChange={e => setOrderDir(e.target.value)}
              style={{ height: '38px', minWidth: '80px' }}
            >
              <option value="asc">A-Z</option>
              <option value="desc">Z-A</option>
            </select>
            <div className="input-icon" style={{ position: 'relative' }}>
              <span className="opacity-50" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }}>🔍</span>
              <input 
                type="text" 
                className="form-control glass-input" 
                placeholder="Search devices..." 
                value={search}
                onChange={e => setSearch(e.target.value)}
                style={{ paddingLeft: '38px', height: '38px' }}
              />
            </div>
            <Link to="/dashboard/integration/device/mqtt/edit" className="btn btn-primary d-flex align-center gap-2">
               <span style={{ fontSize: '1.2rem' }}>+</span> <span>New</span>
            </Link>
          </div>
        </div>
        <div className="card-body p-4">
          <CheckMqttPanel />

          <div className={`dimmer ${loading ? 'active' : ''}`}>
            <div className="loader"></div>
            <div className="dimmer-content">
              <div className="row">
                {mqttDevices.map((device, index) => (
                  <MqttDeviceBox 
                    key={device.id}
                    device={device}
                    deviceIndex={index}
                    houses={houses}
                    updateDeviceProperty={updateDeviceProperty}
                    saveDevice={saveDevice}
                    deleteDevice={deleteDevice}
                    user={state.user}
                  />
                ))}
                {mqttDevices.length === 0 && !loading && (
                  <div className="col-12 py-5 text-center opacity-60">
                    <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📻</div>
                    <p>No MQTT devices found. Start by adding one or check your broker connection.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
