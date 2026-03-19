import React, { useState, useEffect, useContext, useCallback, useMemo } from 'react';
import { AppContext } from '../../../context/AppContext.jsx';
import MatterDeviceBox from './MatterDeviceBox';
import EmptyState from './EmptyState';
import { RequestStatus } from '../../../utils/consts';

const compareDevices = (deviceA, deviceB) => {
  if (deviceA.external_id !== deviceB.external_id) return false;
  if (deviceA.features.length !== deviceB.features.length) return false;
  if (deviceA.params.length !== deviceB.params.length) return false;
  
  const aFeatures = deviceA.features.map(f => f.external_id).sort();
  const bFeatures = deviceB.features.map(f => f.external_id).sort();
  for (let i = 0; i < aFeatures.length; i++) {
    if (aFeatures[i] !== bFeatures[i]) return false;
  }
  return true;
};

const getDeviceParam = (device, name) => {
  const param = device.params?.find(p => p.name === name);
  return param ? param.value : null;
};

export default function MatterDevices() {
  const { state } = useContext(AppContext);
  const { httpClient } = state;

  const [search, setSearch] = useState('');
  const [orderDir, setOrderDir] = useState('asc');
  const [matterDevices, setMatterDevices] = useState([]);
  const [pairedDevices, setPairedDevices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pairedLoading, setPairedLoading] = useState(false);
  const [matterEnabled, setMatterEnabled] = useState(null);
  const [housesWithRooms, setHousesWithRooms] = useState([]);
  const [nodesIsConnected, setNodesIsConnected] = useState(new Map());
  const [devicesThatAlreadyExistButWithDifferentNodeId, setDevicesThatAlreadyExistButWithDifferentNodeId] = useState(new Map());

  const loadConfiguration = useCallback(async () => {
    try {
      const res = await httpClient.get('/api/v1/service/matter/variable/MATTER_ENABLED');
      setMatterEnabled(res.value === 'true');
    } catch (e) {
      setMatterEnabled(false);
    }
  }, [httpClient]);

  const getHouses = useCallback(async () => {
    try {
      const res = await httpClient.get('/api/v1/house', { expand: 'rooms' });
      setHousesWithRooms(res);
    } catch (e) {
      console.error('Failed to fetch houses', e);
    }
  }, [httpClient]);

  const getMatterDevices = useCallback(async () => {
    try {
      setLoading(true);
      const options = { order_dir: orderDir };
      if (search) options.search = search;
      
      const devices = await httpClient.get('/api/v1/service/matter/device', options);
      setMatterDevices(devices);
      
      const nodes = await httpClient.get('/api/v1/service/matter/node');
      const connectionMap = new Map();
      nodes.forEach(node => connectionMap.set(node.node_id, node.is_connected));
      setNodesIsConnected(connectionMap);
    } catch (e) {
      console.error('Failed to fetch Matter devices', e);
    } finally {
      setLoading(false);
    }
  }, [httpClient, orderDir, search]);

  const getPairedDevices = useCallback(async () => {
    try {
      setPairedLoading(true);
      const paired = await httpClient.get('/api/v1/service/matter/paired-device');
      
      // Filter out devices already in Gladys
      const filtered = paired.filter(p => !matterDevices.some(m => compareDevices(m, p)));
      
      const existMap = new Map();
      const pairedByUniqueId = paired.reduce((acc, d) => {
        const uid = getDeviceParam(d, 'UNIQUE_ID');
        if (uid) (acc[uid] = acc[uid] || []).push(d);
        return acc;
      }, {});
      
      const mByUniqueId = matterDevices.reduce((acc, d) => {
        const uid = getDeviceParam(d, 'UNIQUE_ID');
        if (uid) (acc[uid] = acc[uid] || []).push(d);
        return acc;
      }, {});

      Object.entries(pairedByUniqueId).forEach(([uid, pDevices]) => {
        const mDevices = mByUniqueId[uid];
        if (mDevices && mDevices.length === pDevices.length) {
          pDevices.forEach((pd, i) => {
            existMap.set(pd.external_id, mDevices[i].external_id);
          });
        }
      });

      setDevicesThatAlreadyExistButWithDifferentNodeId(existMap);
      setPairedDevices(filtered);
    } catch (e) {
      console.error('Failed to fetch paired devices', e);
    } finally {
      setPairedLoading(false);
    }
  }, [httpClient, matterDevices]);

  useEffect(() => {
    const init = async () => {
      await Promise.all([loadConfiguration(), getHouses()]);
    };
    init();
  }, [loadConfiguration, getHouses]);

  useEffect(() => {
    if (matterEnabled) {
      getMatterDevices();
    }
  }, [matterEnabled, getMatterDevices]);

  useEffect(() => {
    if (matterEnabled && matterDevices.length >= 0) {
      getPairedDevices();
    }
  }, [matterEnabled, matterDevices.length, getPairedDevices]);

  const filteredPairedDevices = useMemo(() => {
    let list = pairedDevices;
    if (search) {
      const s = search.toLowerCase();
      list = list.filter(d => (d.name?.toLowerCase().includes(s) || d.model?.toLowerCase().includes(s)));
    }
    return list.sort((a, b) => {
      const nA = (a.name || a.model || '').toLowerCase();
      const nB = (b.name || b.model || '').toLowerCase();
      return orderDir === 'asc' ? nA.localeCompare(nB) : nB.localeCompare(nA);
    });
  }, [pairedDevices, search, orderDir]);

  return (
    <div className="animate-fade-in">
      <div className="card glass-card mb-4">
        <div className="card-header d-flex justify-between align-center p-4">
          <h3 className="card-title m-0">Matter Devices</h3>
          <div className="d-flex gap-2">
            <select 
              className="form-control glass-input w-auto" 
              value={orderDir}
              onChange={e => setOrderDir(e.target.value)}
            >
              <option value="asc">A-Z</option>
              <option value="desc">Z-A</option>
            </select>
            <div className="input-icon" style={{ position: 'relative' }}>
              <span style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', opacity: 0.5 }}>🔍</span>
              <input 
                type="text" 
                className="form-control glass-input" 
                placeholder="Search..." 
                style={{ paddingLeft: '35px' }}
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
            <button className="btn btn-outline-white-20 p-2" onClick={getMatterDevices}>
              🔄
            </button>
          </div>
        </div>
        
        <div className="card-body p-4">
          {matterEnabled === false && (
            <div className="alert alert-warning">
              Matter service is disabled. Check settings to enable it.
            </div>
          )}

          {pairedLoading && (
            <div className="alert alert-info d-flex align-center gap-3">
              <div className="spinner spinner-sm"></div>
              <span>Searching for newly paired Matter devices...</span>
            </div>
          )}

          {filteredPairedDevices.length > 0 && (
            <div className="mb-5">
              <h4 className="mb-3 text-primary">New Paired Devices</h4>
              <div className="row">
                {filteredPairedDevices.map(device => (
                  <MatterDeviceBox 
                    key={device.external_id}
                    device={device}
                    editable={true}
                    httpClient={httpClient}
                    housesWithRooms={housesWithRooms}
                    nodesIsConnected={nodesIsConnected}
                    refreshMatterDevices={getMatterDevices}
                  />
                ))}
              </div>
            </div>
          )}

          <h4 className="mb-3">Configured Devices</h4>
          <div className="row">
            {matterDevices.map((device, index) => (
              <MatterDeviceBox 
                key={device.id}
                device={device}
                deviceIndex={index}
                editable={true}
                deleteButton={true}
                httpClient={httpClient}
                housesWithRooms={housesWithRooms}
                nodesIsConnected={nodesIsConnected}
                refreshMatterDevices={getMatterDevices}
              />
            ))}
            {matterDevices.length === 0 && !pairedLoading && filteredPairedDevices.length === 0 && (
              <EmptyState matterEnabled={matterEnabled} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
