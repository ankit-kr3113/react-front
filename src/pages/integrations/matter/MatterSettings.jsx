import React, { useState, useEffect, useContext, useCallback } from 'react';
import { AppContext } from '../../../context/AppContext.jsx';

const DeviceDisplay = ({
  device,
  nodeId,
  collapsedDevices,
  visibleKeys,
  toggleDevice,
  toggleKeys,
  parentPath = ''
}) => {
  const devicePath = parentPath ? `${parentPath}-${device.number}` : `${nodeId}-${device.number}`;
  const isCollapsed = collapsedDevices[devicePath];
  const level = parentPath.split('-').length - 1;

  return (
    <div className={`mb-4 ${level > 0 ? 'ml-4' : ''}`}>
      <div 
        className="d-flex align-items-center cursor-pointer mb-3 p-2 rounded hover-bg-white-5" 
        onClick={() => toggleDevice(devicePath)}
        style={{ cursor: 'pointer' }}
      >
        <i className={`fe fe-chevron-${isCollapsed ? 'right' : 'down'} me-2`} style={{ marginRight: '10px' }} />
        <h6 className="mb-0">
          {level > 0 && <span className="text-muted mr-2">Child Endpoint:</span>}
          Device: {device.name} (Endpoint: {device.number})
        </h6>
      </div>

      {!isCollapsed && (
        <div className="animate-fade-in pl-4 border-left ml-2">
          <div className="table-responsive">
            <table className="table table-sm text-muted">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Cluster Name</th>
                  <th>Attributes</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {device.cluster_clients.map(cluster => {
                  const clusterKey = `${devicePath}-${cluster.id}`;
                  const areKeysVisible = visibleKeys[clusterKey];

                  return (
                    <React.Fragment key={cluster.id}>
                      <tr>
                        <td>{cluster.id}</td>
                        <td className="text-white font-weight-bold">{cluster.name}</td>
                        <td>
                           <div className="d-flex flex-wrap gap-1">
                             {cluster.attributes.map((attr, idx) => (
                               <span key={idx} className="badge badge-outline-white-20 small">{attr}</span>
                             ))}
                           </div>
                        </td>
                        <td>
                          <button className="btn btn-outline-white-20 btn-xs" onClick={(e) => { e.stopPropagation(); toggleKeys(clusterKey); }}>
                            {areKeysVisible ? 'Hide Keys' : 'Show Keys'}
                          </button>
                        </td>
                      </tr>
                      {areKeysVisible && (
                        <tr>
                          <td colSpan="4" className="bg-white-5 p-3 rounded">
                            <div className="small">
                              <span className="text-muted d-block mb-2">Detailed Attribute Keys:</span>
                              <div className="row m-0">
                                {cluster.all_keys.map((key, idx) => (
                                  <div key={idx} className="col-lg-3 col-md-4 col-sm-6 p-1">
                                    <code className="text-info">{key}</code>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>

          {device.child_endpoints?.length > 0 && (
            <div className="mt-4">
              {device.child_endpoints.map(childDevice => (
                <DeviceDisplay
                  key={childDevice.number}
                  device={childDevice}
                  nodeId={nodeId}
                  collapsedDevices={collapsedDevices}
                  visibleKeys={visibleKeys}
                  toggleDevice={toggleDevice}
                  toggleKeys={toggleKeys}
                  parentPath={devicePath}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default function MatterSettings() {
  const { state } = useContext(AppContext);
  const { httpClient } = state;

  const [matterEnabled, setMatterEnabled] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [nodes, setNodes] = useState([]);
  const [loadingNodes, setLoadingNodes] = useState(false);
  const [decommissioningNodes, setDecommissioningNodes] = useState({});
  const [collapsedDevices, setCollapsedDevices] = useState({});
  const [visibleKeys, setVisibleKeys] = useState({});
  const [hasIpv6, setHasIpv6] = useState(null);

  const loadConfiguration = useCallback(async () => {
    try {
      const { value } = await httpClient.get('/api/v1/service/matter/variable/MATTER_ENABLED');
      setMatterEnabled(value === 'true');
      
      const ipv6 = await httpClient.get('/api/v1/service/matter/ipv6');
      setHasIpv6(ipv6.has_ipv6);
    } catch (e) {
      console.error(e);
      setMatterEnabled(false);
    }
  }, [httpClient]);

  const loadNodes = useCallback(async () => {
    setLoadingNodes(true);
    try {
      const res = await httpClient.get('/api/v1/service/matter/node');
      const collapsed = {};
      res.forEach(node => {
        node.devices.forEach(device => {
          collapsed[`${node.node_id}-${device.number}`] = true;
        });
      });
      setNodes(res);
      setCollapsedDevices(collapsed);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingNodes(false);
    }
  }, [httpClient]);

  useEffect(() => {
    const init = async () => {
      setLoading(true);
      await loadConfiguration();
    };
    init();
  }, [loadConfiguration]);

  useEffect(() => {
    if (matterEnabled) {
      loadNodes();
    } else {
      setLoading(false);
    }
  }, [matterEnabled, loadNodes]);

  useEffect(() => {
    if (nodes.length >= 0) setLoading(false);
  }, [nodes]);

  const toggleMatter = async (enable) => {
    setSaving(true);
    try {
      await httpClient.post('/api/v1/service/matter/variable/MATTER_ENABLED', {
        value: enable ? 'true' : 'false'
      });
      await httpClient.post(`/api/v1/service/matter/${enable ? 'start' : 'stop'}`);
      setMatterEnabled(enable);
      if (enable) await loadNodes();
      else setNodes([]);
    } catch (e) {
      console.error(e);
    } finally {
      setSaving(false);
    }
  };

  const decommissionNode = async (nodeId) => {
    if (!window.confirm('Are you sure you want to decommission this node? This cannot be undone.')) return;
    setDecommissioningNodes(prev => ({ ...prev, [nodeId]: true }));
    try {
      await httpClient.post(`/api/v1/service/matter/node/${nodeId}/decommission`);
      await loadNodes();
    } catch (e) {
      console.error(e);
    } finally {
      setDecommissioningNodes(prev => ({ ...prev, [nodeId]: false }));
    }
  };

  const toggleDevice = (path) => {
    setCollapsedDevices(prev => ({ ...prev, [path]: !prev[path] }));
  };

  const toggleKeys = (key) => {
    setVisibleKeys(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const downloadJson = () => {
    const dataStr = JSON.stringify(nodes, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `matter-nodes-${new Date().toISOString()}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  if (loading) return <div className="spinner-wrapper"><div className="spinner"></div></div>;

  return (
    <div className="card glass-card animate-fade-in">
      <div className="card-header p-4 d-flex justify-between align-center">
        <h3 className="card-title m-0">Matter Settings</h3>
        {matterEnabled && nodes.length > 0 && (
          <button className="btn btn-sm btn-outline-white-20" onClick={downloadJson}>
            Download Nodes JSON ⬇️
          </button>
        )}
      </div>
      <div className="card-body p-4">
        {hasIpv6 === false && (
          <div className="alert alert-danger mb-4">
            IPv6 is not enabled on your network. Matter requires IPv6 to discover and communicate with devices.
          </div>
        )}
        
        {!matterEnabled ? (
          <div className="text-center py-5">
            <div className="alert alert-warning mb-4 d-inline-block">
              Matter service is currently disabled.
            </div>
            <div>
              <button 
                className={`btn btn-success ${saving ? 'loading' : ''}`} 
                onClick={() => toggleMatter(true)}
                disabled={saving}
              >
                Enable Matter Service
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="alert alert-info mb-5">
              Matter service is running. You can manage your commissioned nodes and endpoints below.
            </div>

            <div className={`dimmer ${loadingNodes ? 'active' : ''}`}>
              <div className="loader"></div>
              <div className="dimmer-content">
                <h4 className="mb-4">Commissioned Nodes</h4>
                {nodes.length === 0 ? (
                  <div className="text-center py-5 opacity-50 border rounded bg-white-5">
                    No nodes commissioned yet.
                  </div>
                ) : (
                  nodes.map(node => (
                    <div key={node.node_id} className={`card mb-4 bg-white-5 border-white-10 ${decommissioningNodes[node.node_id] ? 'loading' : ''}`}>
                      <div className="card-header p-3 d-flex justify-between align-center border-white-10">
                        <div>
                          <h5 className="mb-1 m-0" style={{ fontSize: '1rem' }}>
                            {node.node_information.vendor_name} - {node.node_information.product_name}
                          </h5>
                          <small className="text-muted">
                            Node: {node.node_id} | V: {node.node_information.vendor_id} | P: {node.node_information.product_id}
                          </small>
                        </div>
                        <button 
                          className="btn btn-sm btn-danger" 
                          onClick={() => decommissionNode(node.node_id)}
                          disabled={decommissioningNodes[node.node_id]}
                        >
                          Decommission
                        </button>
                      </div>
                      <div className="card-body p-4">
                        {node.devices.map(device => (
                          <DeviceDisplay
                            key={device.number}
                            device={device}
                            nodeId={node.node_id}
                            collapsedDevices={collapsedDevices}
                            visibleKeys={visibleKeys}
                            toggleDevice={toggleDevice}
                            toggleKeys={toggleKeys}
                          />
                        ))}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="mt-5 pt-4 border-top border-white-10">
              <button 
                className={`btn btn-danger ${saving ? 'loading' : ''}`} 
                onClick={() => toggleMatter(false)}
                disabled={saving}
              >
                Disable Matter Service
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
