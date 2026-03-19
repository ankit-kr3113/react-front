import React, { useState, useEffect } from 'react';
import DeviceFeatures from '../../../components/device/view/DeviceFeatures';

const MatterDeviceBox = ({ 
  device: initialDevice, 
  deviceIndex, 
  editable, 
  deleteButton, 
  housesWithRooms, 
  nodesIsConnected,
  httpClient,
  refreshMatterDevices 
}) => {
  const [device, setDevice] = useState(initialDevice);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);
  const [showParams, setShowParams] = useState(false);

  useEffect(() => {
    setDevice(initialDevice);
  }, [initialDevice]);

  const updateName = (e) => {
    setDevice({ ...device, name: e.target.value });
  };

  const updateRoom = (e) => {
    setDevice({ ...device, room_id: e.target.value });
  };

  const saveDevice = async () => {
    setLoading(true);
    setErrorMessage(null);
    try {
      const deviceDidNotExist = !device.id;
      const savedDevice = await httpClient.post('/api/v1/device', device);
      if (deviceDidNotExist) {
        savedDevice.alreadyExist = true;
      }
      setDevice(savedDevice);
      if (refreshMatterDevices) refreshMatterDevices();
    } catch (e) {
      setErrorMessage(e.response?.status === 409 ? 'Device already exists with this ID.' : 'Failed to save device.');
    } finally {
      setLoading(false);
    }
  };

  const deleteDevice = async () => {
    if (!window.confirm(`Are you sure you want to delete ${device.name}?`)) return;
    setLoading(true);
    setErrorMessage(null);
    try {
      if (device.selector) {
        await httpClient.delete(`/api/v1/device/${device.selector}`);
      }
      if (refreshMatterDevices) refreshMatterDevices();
    } catch (e) {
      setErrorMessage('Failed to delete device.');
    } finally {
      setLoading(false);
    }
  };

  const validModel = device.features && device.features.length > 0;
  const nodeId = device.external_id?.split(':')[1];
  const nodeIsDisconnected = nodesIsConnected && nodeId ? nodesIsConnected.get(nodeId) === false : false;

  return (
    <div className="col-md-6 mb-4">
      <div className={`card glass-card h-100 ${loading ? 'loading' : ''}`}>
        <div className="card-header d-flex justify-between align-center p-3">
          <h4 className="card-title m-0" style={{ fontSize: '1rem', fontWeight: 600 }}>{device.name}</h4>
          {nodeIsDisconnected && (
            <span className="badge badge-danger">
              Disconnected <i className="fe fe-wifi-off ml-1" />
            </span>
          )}
        </div>
        <div className="card-body p-4">
          {errorMessage && <div className="alert alert-danger p-2 mb-3 small">{errorMessage}</div>}
          
          <div className="form-group mb-3">
            <label className="form-label small text-muted mb-1">Device Name</label>
            <input
              type="text"
              value={device.name}
              onChange={updateName}
              className="form-control glass-input"
              placeholder="e.g. Living Room Lamp"
              disabled={!editable || !validModel || loading}
            />
          </div>

          {housesWithRooms && (
            <div className="form-group mb-3">
              <label className="form-label small text-muted mb-1">Room</label>
              <select
                onChange={updateRoom}
                className="form-control glass-input"
                value={device.room_id || ''}
                disabled={!editable || !validModel || loading}
              >
                <option value="">Select a room</option>
                {housesWithRooms.map(house => (
                  <optgroup key={house.id} label={house.name}>
                    {house.rooms.map(room => (
                      <option key={room.id} value={room.id}>
                        {room.name}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </div>
          )}

          <div className="form-group mb-3">
            <label className="form-label small text-muted mb-1">Features</label>
            <DeviceFeatures features={device.features} />
          </div>

          {device.params && device.params.length > 0 && (
            <div className="mb-3">
              <button 
                onClick={() => setShowParams(!showParams)} 
                className="btn btn-sm btn-outline-white-20 p-1 px-2 d-flex align-center gap-1"
                type="button"
                style={{ fontSize: '0.75rem' }}
              >
                <i className={`fe fe-chevron-${showParams ? 'up' : 'down'}`} />
                {showParams ? 'Hide Details' : 'Show Details'}
              </button>
              {showParams && (
                <div className="mt-2 p-2 rounded bg-white-5" style={{ fontSize: '0.75rem', maxHeight: '150px', overflowY: 'auto' }}>
                  <table className="table table-sm table-borderless m-0 text-muted">
                    <tbody>
                      {device.params.map(param => (
                        <tr key={param.name}>
                          <td className="p-1 font-weight-bold">{param.name}:</td>
                          <td className="p-1 text-break">{param.value}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          <div className="d-flex gap-2 mt-4">
            {device.alreadyExist || device.id ? (
              <button className="btn btn-sm btn-outline-primary" disabled={true}>
                Already in Gladys
              </button>
            ) : (
              <button onClick={saveDevice} className="btn btn-sm btn-success" disabled={loading}>
                {loading ? 'Saving...' : 'Add to Gladys'}
              </button>
            )}
            {deleteButton && device.id && (
              <button onClick={deleteDevice} className="btn btn-sm btn-danger" disabled={loading}>
                Delete
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MatterDeviceBox;
