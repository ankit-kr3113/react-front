import React, { useState, useEffect, useContext, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { v4 as uuidv4 } from 'uuid';
import { AppContext } from '../../../context/AppContext.jsx';
import MqttFeatureBox from './MqttFeatureBox';
import MqttDeviceForm from './MqttDeviceForm';
import { RequestStatus } from '../../../utils/consts';

// These should ideally come from a central consts.js, but mirroring Preact for now
const DEVICE_FEATURE_CATEGORIES = {
  TEMPERATURE_SENSOR: 'temperature-sensor',
  HUMIDITY_SENSOR: 'humidity-sensor',
  LIGHT_SENSOR: 'light-sensor',
  BATTERY: 'battery',
  SWITCH: 'switch',
  ENERGY_SENSOR: 'energy-sensor',
  TELEINFORMATION: 'teleinformation',
  TEXT: 'text'
};

const DEVICE_FEATURE_TYPES = {
  SWITCH: { BINARY: 'binary' },
  TEXT: { TEXT: 'text' },
  BUTTON: { PUSH: 'push' },
  ENERGY_SENSOR: { 
    THIRTY_MINUTES_CONSUMPTION: 'thirty-minutes-consumption',
    THIRTY_MINUTES_CONSUMPTION_COST: 'thirty-minutes-consumption-cost'
  }
};

export default function MqttDeviceEdit() {
  const { deviceSelector } = useParams();
  const navigate = useNavigate();
  const { state } = useContext(AppContext);
  const { httpClient } = state;

  const [device, setDevice] = useState(null);
  const [houses, setHouses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saveStatus, setSaveStatus] = useState(null);
  const [selectedFeature, setSelectedFeature] = useState('');

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const housesRes = await httpClient.get('/api/v1/house', { expand: 'rooms' });
      setHouses(housesRes);

      const integration = await httpClient.get('/api/v1/service/mqtt');

      if (deviceSelector) {
        const loadedDevice = await httpClient.get(`/api/v1/device/${deviceSelector}`);
        setDevice(loadedDevice);
      } else {
        setDevice({
          name: '',
          external_id: 'mqtt:',
          selector: '',
          service_id: integration.id,
          should_poll: false,
          features: [],
          params: []
        });
      }
    } catch (e) {
      console.error('Failed to load MQTT device edit data', e);
    } finally {
      setLoading(false);
    }
  }, [httpClient, deviceSelector]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const updateDeviceProperty = (property, value) => {
    setDevice(prev => {
      const updated = { ...prev, [property]: value };
      if (property === 'external_id') {
        updated.selector = value;
      }
      return updated;
    });
  };

  const updateFeatureProperty = (index, property, value) => {
    setDevice(prev => {
      const newFeatures = [...prev.features];
      newFeatures[index] = { ...newFeatures[index], [property]: value };
      return { ...prev, features: newFeatures };
    });
  };

  const updateDeviceParam = (name, value) => {
    setDevice(prev => {
      const newParams = [...(prev.params || [])];
      const index = newParams.findIndex(p => p.name === name);
      if (index > -1) {
        newParams[index] = { ...newParams[index], value };
      } else {
        newParams.push({ name, value });
      }
      return { ...prev, params: newParams };
    });
  };

  const addFeature = () => {
    if (!selectedFeature) return;
    const [category, type] = selectedFeature.split('|');
    
    const newFeature = {
      id: uuidv4(),
      category,
      type,
      external_id: `mqtt:${category}-${type}-${Math.floor(Math.random() * 1000)}`,
      read_only: true,
      has_feedback: false,
      keep_history: true,
      min: 0,
      max: 100
    };

    if (type === 'binary') {
      newFeature.max = 1;
    }

    setDevice(prev => ({
      ...prev,
      features: [...prev.features, newFeature]
    }));
    setSelectedFeature('');
  };

  const deleteFeature = (index) => {
    setDevice(prev => {
      const featureToDelete = prev.features[index];
      const newFeatures = prev.features.filter((_, i) => i !== index);
      // Also clean up related params if any
      const newParams = (prev.params || []).filter(p => !p.name.includes(featureToDelete.id));
      return { ...prev, features: newFeatures, params: newParams };
    });
  };

  const createEnergyConsumptionFeatures = async (index) => {
    const parent = device.features[index];
    const consumptionId = uuidv4();
    const costId = uuidv4();

    const consumptionFeature = {
      id: consumptionId,
      category: 'energy-sensor',
      type: 'thirty-minutes-consumption',
      external_id: `${parent.external_id}_consumption`,
      name: `${parent.name} - Consumption`,
      unit: 'kWh',
      read_only: true,
      keep_history: true,
      min: 0,
      max: 1000000,
      energy_parent_id: parent.id
    };

    const costFeature = {
      id: costId,
      category: 'energy-sensor',
      type: 'thirty-minutes-consumption-cost',
      external_id: `${parent.external_id}_cost`,
      name: `${parent.name} - Cost`,
      unit: 'EUR',
      read_only: true,
      keep_history: true,
      min: 0,
      max: 1000000,
      energy_parent_id: consumptionId
    };

    setDevice(prev => ({
      ...prev,
      features: [...prev.features, consumptionFeature, costFeature]
    }));
  };

  const handleSave = async () => {
    setSaveStatus(RequestStatus.Getting);
    try {
      // Basic validation
      if (!device.name || !device.external_id) {
         setSaveStatus(RequestStatus.ValidationError);
         return;
      }

      await httpClient.post('/api/v1/device', device);
      setSaveStatus(RequestStatus.Success);
      setTimeout(() => navigate('/dashboard/integration/device/mqtt'), 1500);
    } catch (e) {
      console.error(e);
      setSaveStatus(RequestStatus.Error);
    }
  };

  if (loading) return <div className="p-5 text-center"><div className="spinner"></div></div>;

  return (
    <div className="animate-fade-in mt-2">
      <div className="card glass-card">
        <div className="card-header p-4 d-flex align-center gap-3">
          <Link to="/dashboard/integration/device/mqtt" className="btn btn-sm btn-outline-white-20">
            ← Back
          </Link>
          <h3 className="card-title m-0">
            {deviceSelector ? `Edit ${device?.name}` : 'Create New MQTT Device'}
          </h3>
        </div>
        <div className="card-body p-4">
          {saveStatus === RequestStatus.Success && (
            <div className="alert alert-success bg-glass-success border-0 mb-4 animate-slide-in">
              Device saved successfully! Redirecting...
            </div>
          )}
          {saveStatus === RequestStatus.Error && (
            <div className="alert alert-danger bg-glass-danger border-0 mb-4 animate-slide-in">
              Failed to save device. Please check technical logs.
            </div>
          )}
          {saveStatus === RequestStatus.ValidationError && (
            <div className="alert alert-warning bg-glass-warning border-0 mb-4 animate-slide-in">
              Please fill in all mandatory fields (Name and External ID).
            </div>
          )}

          <div className="row">
            <div className="col-12 col-md-4">
              <h4 className="mb-3 small text-uppercase tracking-wider opacity-60">General Information</h4>
              <MqttDeviceForm 
                device={device} 
                deviceIndex={0} 
                houses={houses} 
                updateDeviceProperty={(_, p, v) => updateDeviceProperty(p, v)}
                user={state.user}
                hideFeatures={true}
              />
            </div>
            <div className="col-12 col-md-8">
              <div className="d-flex justify-between align-baseline mb-3">
                 <h4 className="small text-uppercase tracking-wider opacity-60">Features</h4>
                 <div className="d-flex gap-2 align-center">
                    <select 
                      className="form-control glass-input w-auto p-1 px-3" 
                      value={selectedFeature}
                      onChange={e => setSelectedFeature(e.target.value)}
                      style={{ height: '32px', fontSize: '0.8rem' }}
                    >
                      <option value="">Add a feature...</option>
                      <optgroup label="Sensors">
                        <option value="temperature-sensor|decimal">Temperature</option>
                        <option value="humidity-sensor|decimal">Humidity</option>
                        <option value="light-sensor|decimal">Light</option>
                        <option value="energy-sensor|decimal">Energy</option>
                      </optgroup>
                      <optgroup label="Controls">
                        <option value="switch|binary">Switch/Plug</option>
                        <option value="light|binary">Light (On/Off)</option>
                        <option value="shutter|integer">Shutter</option>
                      </optgroup>
                    </select>
                    <button 
                      className="btn btn-xs btn-primary" 
                      onClick={addFeature}
                      disabled={!selectedFeature}
                    >
                      Add
                    </button>
                 </div>
              </div>

              <div className="row">
                {device.features.map((feature, index) => (
                  <MqttFeatureBox 
                    key={feature.id}
                    feature={feature}
                    featureIndex={index}
                    device={device}
                    updateFeatureProperty={updateFeatureProperty}
                    deleteFeature={deleteFeature}
                    updateDeviceParam={updateDeviceParam}
                    createEnergyConsumptionFeatures={createEnergyConsumptionFeatures}
                  />
                ))}
                {device.features.length === 0 && (
                  <div className="col-12 py-4 text-center border border-dashed border-white-10 rounded opacity-40 italic">
                    No features configured yet. Select one above and click "Add".
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="mt-5 pt-4 border-top border-white-10 d-flex gap-3">
             <button 
               className={`btn btn-primary px-5 ${saveStatus === RequestStatus.Getting ? 'loading' : ''}`}
               onClick={handleSave}
               disabled={saveStatus === RequestStatus.Getting}
             >
               {deviceSelector ? 'Update Device' : 'Create Device'}
             </button>
             <Link to="/dashboard/integration/device/mqtt" className="btn btn-outline-white-20">
               Cancel
             </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
