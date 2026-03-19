import React, { useState, useEffect, useContext, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AppContext } from '../context/AppContext.jsx';
import SelectBoxType from '../components/widgets/SelectBoxType.jsx';
import EditWeatherBox from '../components/widgets/EditWeatherBox.jsx';
import EditCameraBox from '../components/widgets/EditCameraBox.jsx';
import EditDevicesInRoom from '../components/widgets/EditDevicesInRoom.jsx';
import EditDevices from '../components/widgets/EditDevices.jsx';
import EditSceneBox from '../components/widgets/EditSceneBox.jsx';
import EditClockBox from '../components/widgets/EditClockBox.jsx';
import EditChartBox from '../components/widgets/EditChartBox.jsx';

export default function EditDashboard() {
  const { selector } = useParams();
  const navigate = useNavigate();
  const { state } = useContext(AppContext);
  
  const [dashboard, setDashboard] = useState(null);
  const [dashboards, setDashboards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [askDelete, setAskDelete] = useState(false);

  const loadData = useCallback(async () => {
    if (selector === 'new') {
      setDashboard({
        name: 'New Dashboard',
        type: 'main',
        visibility: 'private',
        boxes: [[]]
      });
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const [dashRes, dashboardsRes] = await Promise.all([
        state.httpClient.get(`/api/v1/dashboard/${selector}`),
        state.httpClient.get('/api/v1/dashboard')
      ]);
      setDashboard(dashRes);
      setDashboards(dashboardsRes);
    } catch (e) {
      console.error('Failed to load dashboard data', e);
    } finally {
      setLoading(false);
    }
  }, [selector, state.httpClient]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const saveDashboard = async () => {
    try {
      setSaving(true);
      
      // Filter out boxes that are still in 'new' state (not configured)
      // and ensure each box has its properties at the top level (already flattened in widgets)
      const cleanedBoxes = dashboard.boxes.map(column => 
        column.filter(box => box.type !== 'new')
      );

      const dashboardToSave = {
        name: dashboard.name,
        type: dashboard.type || 'main',
        visibility: dashboard.visibility || 'private',
        boxes: cleanedBoxes
      };

      if (selector === 'new') {
        const created = await state.httpClient.post('/api/v1/dashboard', dashboardToSave);
        navigate(`/dashboard/${created.selector}`);
      } else {
        await state.httpClient.patch(`/api/v1/dashboard/${selector}`, dashboardToSave);
        navigate(`/dashboard/${selector}`);
      }
    } catch (e) {
      console.error('Failed to save dashboard', e);
      // If the error has details from Joi, log them better
      if (e.response?.data?.message) {
        console.error('Validation error:', e.response.data.message);
      }
    } finally {
      setSaving(false);
    }
  };

  const deleteDashboard = async () => {
    try {
      setDeleting(true);
      await state.httpClient.delete(`/api/v1/dashboard/${selector}`);
      navigate('/dashboard');
    } catch (e) {
      console.error('Failed to delete dashboard', e);
    } finally {
      setDeleting(false);
    }
  };

  const updateName = (e) => {
    setDashboard({ ...dashboard, name: e.target.value });
  };

  const addColumn = () => {
    const newBoxes = [...dashboard.boxes, []];
    setDashboard({ ...dashboard, boxes: newBoxes });
  };

  const removeColumn = (colIndex) => {
    const newBoxes = dashboard.boxes.filter((_, i) => i !== colIndex);
    setDashboard({ ...dashboard, boxes: newBoxes });
  };

  const addBox = (colIndex, boxIndex = null) => {
    const newBox = { type: 'new' };
    const newBoxes = [...dashboard.boxes];
    if (boxIndex !== null) {
      newBoxes[colIndex].splice(boxIndex + 1, 0, newBox);
    } else {
      newBoxes[colIndex] = [...newBoxes[colIndex], newBox];
    }
    setDashboard({ ...dashboard, boxes: newBoxes });
  };

  const removeBox = (colIndex, boxIndex) => {
    const newBoxes = [...dashboard.boxes];
    newBoxes[colIndex] = newBoxes[colIndex].filter((_, i) => i !== boxIndex);
    setDashboard({ ...dashboard, boxes: newBoxes });
  };

  const moveBox = (colIndex, boxIndex, direction) => {
    const newBoxes = [...dashboard.boxes];
    const column = [...newBoxes[colIndex]];
    const newIndex = direction === 'up' ? boxIndex - 1 : boxIndex + 1;
    
    if (newIndex >= 0 && newIndex < column.length) {
      const temp = column[boxIndex];
      column[boxIndex] = column[newIndex];
      column[newIndex] = temp;
      newBoxes[colIndex] = column;
      setDashboard({ ...dashboard, boxes: newBoxes });
    }
  };

  const updateBox = (colIndex, boxIndex, newBox) => {
    const newBoxes = [...dashboard.boxes];
    newBoxes[colIndex][boxIndex] = newBox;
    setDashboard({ ...dashboard, boxes: newBoxes });
  };

  const renderEditBox = (box, colIndex, boxIndex) => {
    const onUpdate = (newBox) => updateBox(colIndex, boxIndex, newBox);
    switch (box.type) {
      case 'new':
        return <SelectBoxType onSelect={(type) => updateBox(colIndex, boxIndex, { ...box, type })} />;
      case 'weather':
        return <EditWeatherBox box={box} onUpdate={onUpdate} />;
      case 'camera':
        return <EditCameraBox box={box} onUpdate={onUpdate} />;
      case 'devices-in-room':
        return <EditDevicesInRoom box={box} onUpdate={onUpdate} />;
      case 'devices':
        return <EditDevices box={box} onUpdate={onUpdate} />;
      case 'scene':
        return <EditSceneBox box={box} onUpdate={onUpdate} />;
      case 'clock':
        return <EditClockBox box={box} onUpdate={onUpdate} />;
      case 'chart':
        return <EditChartBox box={box} onUpdate={onUpdate} />;
      default:
        return (
          <div className="p-3 text-center">
            <p className="text-muted" style={{ fontSize: '0.85rem' }}>Configuring {box.type}...</p>
            <button className="btn btn-sm btn-outline" onClick={() => updateBox(colIndex, boxIndex, { ...box, type: 'new' })}>
              Change widget type
            </button>
          </div>
        );
    }
  };

  if (loading) return <div className="spinner-wrapper"><div className="spinner"></div></div>;

  return (
    <div className="page">
      <div className="page-main">
        <div className={loading ? 'dimmer active' : 'dimmer'}>
          <div className="loader"><div className="spinner"></div></div>
          <div className="dimmer-content">
            <div className="my-3 my-md-5">
              <div className="container">
                <div className="row">
                  <div className="col-lg-3 mb-4">
                    <div className="card">
                      <div className="card-title p-3 mb-0" style={{ borderBottom: '1px solid var(--border-color)' }}>
                        My Dashboards
                        <button className="btn btn-xs btn-primary">+</button>
                      </div>
                      <div className="list-group list-group-flush">
                        {dashboards.map(d => (
                          <div 
                            key={d.selector} 
                            className={`list-group-item ${d.selector === selector ? 'active' : ''}`}
                            onClick={() => navigate(`/dashboard/${d.selector}/edit`)}
                          >
                            {d.name}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="col-lg-9">
                    <div className="card mb-4" style={{ padding: '24px' }}>
                      <h3 className="mb-4">Edit Dashboard</h3>
                      <div className="form-group mb-4">
                        <label className="form-label">Dashboard Name</label>
                        <input 
                          type="text" 
                          className="form-control" 
                          value={dashboard?.name || ''} 
                          onChange={updateName}
                          placeholder="Enter dashboard name"
                        />
                      </div>

                      <div className="dashboard-columns">
                        {dashboard?.boxes.map((column, colIndex) => {
                          const columnClass = `col-lg-${12 / dashboard.boxes.length}`;
                          return (
                            <div key={colIndex} className={`dashboard-column edit-mode ${columnClass}`}>
                              <div className="column-header d-flex justify-between align-center mb-3">
                                <h3 style={{ margin: 0, fontSize: '0.9rem', fontWeight: '700' }}>Column {colIndex + 1}</h3>
                                {dashboard.boxes.length > 1 && (
                                  <button className="btn btn-icon btn-xs btn-outline-danger" onClick={() => removeColumn(colIndex)}>
                                    🗑️
                                  </button>
                                )}
                              </div>
                              
                              {column.map((box, boxIndex) => (
                                <div key={boxIndex}>
                                  <div className="dashboard-box glass-card edit-box mb-2" style={{ padding: 0 }}>
                                    <div className="d-flex justify-between align-center p-2 px-3" style={{ borderBottom: '1px solid var(--border-color)', background: 'rgba(0,0,0,0.02)' }}>
                                      <div className="box-type-badge" style={{ textTransform: 'capitalize', fontSize: '0.75rem', fontWeight: '700' }}>{box.type}</div>
                                      <div className="d-flex gap-1">
                                        <button className="btn btn-icon btn-xs" onClick={() => moveBox(colIndex, boxIndex, 'up')} disabled={boxIndex === 0}>↑</button>
                                        <button className="btn btn-icon btn-xs" onClick={() => moveBox(colIndex, boxIndex, 'down')} disabled={boxIndex === column.length - 1}>↓</button>
                                        <button className="btn btn-icon btn-xs btn-outline-danger" onClick={() => removeBox(colIndex, boxIndex)}>×</button>
                                      </div>
                                    </div>
                                    {renderEditBox(box, colIndex, boxIndex)}
                                  </div>
                                  <div className="d-flex justify-center mb-2">
                                    <button className="btn btn-xs btn-outline" style={{ borderRadius: '20px', padding: '2px 12px' }} onClick={() => addBox(colIndex, boxIndex)}>
                                      +
                                    </button>
                                  </div>
                                </div>
                              ))}
                              
                              {column.length === 0 && (
                                <button className="btn btn-outline btn-block" onClick={() => addBox(colIndex)}>
                                  + Add Widget
                                </button>
                              )}
                            </div>
                          );
                        })}
                        
                        {dashboard?.boxes.length < 3 && (
                          <div className="dashboard-column d-flex align-center justify-center" style={{ border: '2px dashed var(--border-color)', borderRadius: '12px', minHeight: '150px' }}>
                            <button className="btn btn-outline" onClick={addColumn}>
                              + Add Column
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <footer className="fixed-bottom footer">
        <div className="container">
          <div className="d-flex justify-between align-items-center">
            <div>
              {askDelete ? (
                <div className="d-flex align-center gap-2">
                  <span className="text-danger">Are you sure?</span>
                  <button className="btn btn-primary btn-sm" onClick={() => setAskDelete(false)}>No</button>
                  <button className="btn btn-danger btn-sm" onClick={deleteDashboard} disabled={deleting}>
                    {deleting ? 'Deleting...' : 'Yes, Delete'}
                  </button>
                </div>
              ) : (
                <button className="btn btn-outline-danger btn-sm" onClick={() => setAskDelete(true)}>
                  Delete Dashboard 🗑️
                </button>
              )}
            </div>
            <div className="d-flex gap-2">
              <button className="btn btn-outline btn-sm" onClick={() => navigate(`/dashboard/${selector}`)}>
                Cancel ❌
              </button>
              <button className="btn btn-primary btn-sm" onClick={saveDashboard} disabled={saving}>
                {saving ? 'Saving...' : 'Save Changes ✅'}
              </button>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
