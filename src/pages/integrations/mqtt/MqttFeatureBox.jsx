import React, { useState } from 'react';
import { DeviceFeatureCategoriesIcon } from '../../../utils/consts';

const MqttFeatureBox = ({ 
  feature, 
  featureIndex, 
  updateFeatureProperty, 
  deleteFeature,
  device,
  updateDeviceParam,
  createEnergyConsumptionFeatures
}) => {
  const [showAdvanced, setShowAdvanced] = useState(false);

  const getMqttTopic = () => {
    const isText = feature.category === 'text';
    const publishTopic = `gladys/master/device/${device.external_id}/feature/${feature.external_id}/${isText ? 'text' : 'state'}`;
    const listenTopic = `gladys/device/${device.external_id}/feature/${feature.external_id}/state`;
    return { publishTopic, listenTopic };
  };

  const { publishTopic, listenTopic } = getMqttTopic();

  const getCustomTopic = () => {
    const param = device.params?.find(p => p.name === `mqtt_custom_topic_feature:${feature.id}`);
    return param ? param.value : '';
  };

  const getCustomPath = () => {
    const param = device.params?.find(p => p.name === `mqtt_custom_object_path_feature:${feature.id}`);
    return param ? param.value : '';
  };

  const isEnergyIndex = ['energy-sensor', 'switch', 'teleinformation'].includes(feature.category) && 
                       ['index', 'energy', 'east'].includes(feature.type); // Simplified check

  const hasConsumption = device.features?.some(f => f.energy_parent_id === feature.id);

  return (
    <div className="col-md-6 mb-4 animate-slide-in">
      <div className="card glass-card h-100">
        <div className="card-header p-3 d-flex align-center gap-2 border-white-5">
          <span style={{ fontSize: '1.2rem' }}>
            {DeviceFeatureCategoriesIcon[feature.category]?.[feature.type] ? '⚙️' : '📝'}
          </span>
          <h4 className="card-title m-0 small text-uppercase tracking-wider font-weight-bold opacity-80">
            {feature.category} - {feature.type}
          </h4>
          <button 
            type="button" 
            className="btn btn-xs btn-outline-danger ml-auto"
            onClick={() => deleteFeature(featureIndex)}
          >
            Delete
          </button>
        </div>
        <div className="card-body p-4">
          <div className="form-group mb-3">
            <label className="form-label small text-muted mb-1">Feature Name</label>
            <input
              type="text"
              className="form-control glass-input"
              value={feature.name || ''}
              onChange={(e) => updateFeatureProperty(featureIndex, 'name', e.target.value)}
              placeholder="e.g. Temperature"
            />
          </div>

          <div className="form-group mb-3">
            <label className="form-label small text-muted mb-1">External ID</label>
            <input
              type="text"
              className="form-control glass-input font-monospace"
              value={feature.external_id || 'mqtt:'}
              onChange={(e) => updateFeatureProperty(featureIndex, 'external_id', e.target.value)}
              placeholder="mqtt:my-sensor"
            />
          </div>

          <div className="row">
            {feature.category !== 'text' && (
              <>
                <div className="col-6">
                  <div className="form-group mb-3">
                    <label className="form-label small text-muted mb-1">Min</label>
                    <input
                      type="number"
                      className="form-control glass-input"
                      value={feature.min ?? 0}
                      onChange={(e) => updateFeatureProperty(featureIndex, 'min', parseFloat(e.target.value))}
                    />
                  </div>
                </div>
                <div className="col-6">
                  <div className="form-group mb-3">
                    <label className="form-label small text-muted mb-1">Max</label>
                    <input
                      type="number"
                      className="form-control glass-input"
                      value={feature.max ?? 100}
                      onChange={(e) => updateFeatureProperty(featureIndex, 'max', parseFloat(e.target.value))}
                    />
                  </div>
                </div>
              </>
            )}
          </div>

          <div className="d-flex align-center gap-4 mt-3">
            <label className="d-flex align-center gap-2 cursor-pointer m-0">
              <div className="custom-switch">
                <input 
                  type="checkbox" 
                  className="custom-switch-input"
                  checked={feature.read_only}
                  onChange={(e) => updateFeatureProperty(featureIndex, 'read_only', e.target.checked)}
                />
                <span className="custom-switch-indicator"></span>
              </div>
              <span className="small">Read Only</span>
            </label>

            <label className="d-flex align-center gap-2 cursor-pointer m-0">
              <div className="custom-switch">
                <input 
                  type="checkbox" 
                  className="custom-switch-input"
                  checked={feature.keep_history}
                  onChange={(e) => updateFeatureProperty(featureIndex, 'keep_history', e.target.checked)}
                />
                <span className="custom-switch-indicator"></span>
              </div>
              <span className="small">Keep History</span>
            </label>
          </div>

          <button 
            type="button" 
            className="btn btn-xs btn-outline-white-20 mt-4 w-100"
            onClick={() => setShowAdvanced(!showAdvanced)}
          >
            {showAdvanced ? 'Hide Advanced Settings' : 'Show Advanced Settings'}
          </button>

          {showAdvanced && (
            <div className="mt-4 pt-4 border-top border-white-10 animate-fade-in">
              <div className="mb-3">
                <label className="form-label small text-muted mb-1">MQTT Topic to Publish</label>
                <pre className="bg-black-20 p-2 rounded small font-monospace overflow-hidden text-info" style={{ textOverflow: 'ellipsis' }}>
                  {publishTopic}
                </pre>
              </div>

              <div className="form-group mb-3">
                <label className="form-label small text-muted mb-1">Custom MQTT Topic</label>
                <input
                  type="text"
                  className="form-control glass-input"
                  value={getCustomTopic()}
                  onChange={(e) => updateDeviceParam(`mqtt_custom_topic_feature:${feature.id}`, e.target.value)}
                  placeholder="e.g. zigbee2mqtt/my-device"
                />
              </div>

              <div className="form-group mb-3">
                <label className="form-label small text-muted mb-1">Custom JSON Path</label>
                <input
                  type="text"
                  className="form-control glass-input font-monospace"
                  value={getCustomPath()}
                  onChange={(e) => updateDeviceParam(`mqtt_custom_object_path_feature:${feature.id}`, e.target.value)}
                  placeholder="e.g. temperature"
                />
              </div>

              {!feature.read_only && (
                <div className="mb-3">
                  <label className="form-label small text-muted mb-1">MQTT Topic to Listen</label>
                  <pre className="bg-black-20 p-2 rounded small font-monospace overflow-hidden text-warning" style={{ textOverflow: 'ellipsis' }}>
                    {listenTopic}
                  </pre>
                </div>
              )}
            </div>
          )}

          {isEnergyIndex && !hasConsumption && (
            <div className="mt-4 p-3 bg-glass-info rounded">
              <p className="small m-0 mb-2">Gladys can generate consumption features for this energy sensor.</p>
              <button 
                type="button" 
                className="btn btn-xs btn-info"
                onClick={() => createEnergyConsumptionFeatures(featureIndex)}
              >
                Generate Consumption Features
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MqttFeatureBox;
