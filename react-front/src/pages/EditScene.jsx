import React, { useState, useEffect, useContext, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AppContext } from '../context/AppContext.jsx';
import EditDeviceStateTrigger from '../components/triggers/EditDeviceStateTrigger.jsx';
import EditTimeScheduledTrigger from '../components/triggers/EditTimeScheduledTrigger.jsx';
import TriggerSelector from '../components/triggers/TriggerSelector.jsx';
import ActionSelector from '../components/actions/ActionSelector.jsx';
import EditDeviceAction from '../components/actions/EditDeviceAction.jsx';
import EditMessageSendAction from '../components/actions/EditMessageSendAction.jsx';
import EditDelayAction from '../components/actions/EditDelayAction.jsx';
import EditHttpRequestAction from '../components/actions/EditHttpRequestAction.jsx';

export default function EditScene() {
  const { selector } = useParams();
  const navigate = useNavigate();
  const { state } = useContext(AppContext);

  const [scene, setScene] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const loadScene = useCallback(async () => {
    if (selector === 'new') {
      setScene({
        name: '',
        description: '',
        active: true,
        triggers: [],
        actions: [[]]
      });
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const res = await state.httpClient.get(`/api/v1/scene/${selector}`);
      
      // Ensure structure matches expectation (at least one empty action group at the end if none)
      if (res.actions.length === 0 || res.actions[res.actions.length - 1].length > 0) {
        res.actions.push([]);
      }
      if (!res.triggers) {
        res.triggers = [];
      }
      
      setScene(res);
    } catch (e) {
      console.error('Failed to load scene', e);
      setError('Failed to load scene');
    } finally {
      setLoading(false);
    }
  }, [selector, state.httpClient]);

  useEffect(() => {
    loadScene();
  }, [loadScene]);

  const saveScene = async () => {
    try {
      setSaving(true);
      setError(null);
      if (selector === 'new') {
        await state.httpClient.post('/api/v1/scene', scene);
      } else {
        await state.httpClient.patch(`/api/v1/scene/${selector}`, scene);
      }
      navigate('/dashboard/scene');
    } catch (e) {
      console.error('Failed to save scene', e);
      setError(e.response?.data?.message || 'Failed to save scene');
    } finally {
      setSaving(false);
    }
  };

  const updateSceneMeta = (key, value) => {
    setScene({ ...scene, [key]: value });
  };

  const updateTrigger = (index, newTrigger) => {
    const newTriggers = [...scene.triggers];
    newTriggers[index] = { ...newTriggers[index], ...newTrigger };
    setScene({ ...scene, triggers: newTriggers });
  };

  const addTrigger = () => {
    setScene({
      ...scene,
      triggers: [...scene.triggers, { type: null }]
    });
  };

  const removeTrigger = (index) => {
    const newTriggers = scene.triggers.filter((_, i) => i !== index);
    setScene({ ...scene, triggers: newTriggers });
  };

  const addActionGroupAfter = (index) => {
    const newActions = [...scene.actions];
    newActions.splice(index + 1, 0, []);
    setScene({ ...scene, actions: newActions });
  };

  const addAction = (groupIndex) => {
    const newActions = [...scene.actions];
    newActions[groupIndex] = [...newActions[groupIndex], { type: null }];
    
    // Add new empty group at the end if we just added to the last one
    if (groupIndex === newActions.length - 1) {
      newActions.push([]);
    }
    
    setScene({ ...scene, actions: newActions });
  };

  const updateAction = (groupIndex, actionIndex, newAction) => {
    const newActions = [...scene.actions];
    newActions[groupIndex][actionIndex] = { ...newActions[groupIndex][actionIndex], ...newAction };
    setScene({ ...scene, actions: newActions });
  };

  const removeAction = (groupIndex, actionIndex) => {
    const newActions = [...scene.actions];
    newActions[groupIndex] = newActions[groupIndex].filter((_, i) => i !== actionIndex);
    setScene({ ...scene, actions: newActions });
  };

  const renderTriggerConfig = (trigger, index) => {
    switch (trigger.type) {
      case 'device.state-changed':
        return <EditDeviceStateTrigger trigger={trigger} onUpdate={(val) => updateTrigger(index, val)} />;
      case 'time.scheduled':
        return <EditTimeScheduledTrigger trigger={trigger} onUpdate={(val) => updateTrigger(index, val)} />;
      default:
        return <div className="text-muted">Select a trigger type to configure.</div>;
    }
  };

  const renderActionConfig = (action, groupIndex, actionIndex) => {
    switch (action.type) {
      case 'device.set-value':
        return <EditDeviceAction action={action} onUpdate={(val) => updateAction(groupIndex, actionIndex, val)} />;
      case 'message.send':
        return <EditMessageSendAction action={action} onUpdate={(val) => updateAction(groupIndex, actionIndex, val)} />;
      case 'delay':
        return <EditDelayAction action={action} onUpdate={(val) => updateAction(groupIndex, actionIndex, val)} />;
      case 'http.request':
        return <EditHttpRequestAction action={action} onUpdate={(val) => updateAction(groupIndex, actionIndex, val)} />;
      default:
        return <div className="text-muted">Select an action type to configure.</div>;
    }
  };

  if (loading) return <div className="spinner-wrapper"><div className="spinner"></div></div>;
  if (!scene) return <div className="p-4 text-center">Scene not found</div>;

  return (
    <>
      <header className="page-header">
        <div className="d-flex align-center gap-3">
          <h1>{scene.name}</h1>
          <label className="toggle-switch">
            <input 
              type="checkbox" 
              checked={scene.active} 
              onChange={() => updateSceneMeta('active', !scene.active)}
            />
            <span className="toggle-slider"></span>
          </label>
        </div>
        <div className="d-flex gap-2">
          <button className="btn btn-outline" onClick={() => navigate('/dashboard/scene')}>Cancel</button>
          <button className="btn btn-primary" onClick={saveScene} disabled={saving}>
            {saving ? 'Saving...' : 'Save Scene'}
          </button>
        </div>
      </header>

      <div className="page-body">
        {error && <div className="alert alert-danger mb-4">{error}</div>}

        <div className="card glass-card mb-4 p-4">
          <h2 className="mb-4" style={{ fontSize: '1.2rem' }}>General Settings</h2>
          <div className="grid-2 gap-4">
            <div className="form-group">
              <label className="form-label">Name</label>
              <input 
                type="text" 
                className="form-control" 
                value={scene.name} 
                onChange={e => updateSceneMeta('name', e.target.value)}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Description</label>
              <input 
                type="text" 
                className="form-control" 
                value={scene.description || ''} 
                onChange={e => updateSceneMeta('description', e.target.value)}
                placeholder="What does this scene do?"
              />
            </div>
          </div>
        </div>

        <div className="card glass-card mb-4 p-4">
          <div className="d-flex justify-between align-center mb-4">
            <h2 style={{ fontSize: '1.2rem', margin: 0 }}>Triggers</h2>
            <button className="btn btn-outline btn-sm" onClick={addTrigger}>+ Add Trigger</button>
          </div>
          
          {scene.triggers.length === 0 ? (
            <div className="text-center p-4 text-muted border-dashed" style={{ borderRadius: '8px' }}>
              This scene has no triggers. It can only be started manually.
            </div>
          ) : (
            <div className="trigger-list">
              {scene.triggers.map((trigger, i) => (
                <div key={i} className="trigger-item glass-card mb-3 p-3">
                  <div className="d-flex justify-between align-center mb-2">
                    <div className="badge">{trigger.type || 'New Trigger'}</div>
                    <button className="btn btn-icon btn-xs btn-outline-danger" onClick={() => removeTrigger(i)}>×</button>
                  </div>
                  {!trigger.type ? (
                    <TriggerSelector onSelect={(type) => updateTrigger(i, { type })} />
                  ) : (
                    renderTriggerConfig(trigger, i)
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="action-groups">
          <div className="text-center mb-4">
            <div style={{ height: '40px', width: '2px', background: 'var(--border-color)', margin: '0 auto' }}></div>
            <div className="text-muted" style={{ fontSize: '0.8rem' }}>THEN</div>
            <div style={{ height: '20px', width: '2px', background: 'var(--border-color)', margin: '0 auto' }}></div>
          </div>

          {scene.actions.map((group, groupIndex) => (
            <React.Fragment key={groupIndex}>
              <div className="action-group glass-card mb-4 p-4">
                <div className="d-flex justify-between align-center mb-4">
                  <h3 style={{ fontSize: '1rem', margin: 0 }}>Action Group {groupIndex + 1}</h3>
                  <div className="d-flex gap-2">
                    <button className="btn btn-outline btn-sm" onClick={() => addAction(groupIndex)}>+ Add Action</button>
                  </div>
                </div>

                {group.length === 0 ? (
                  <div className="text-center p-4 text-muted border-dashed" style={{ borderRadius: '8px' }}>
                    No actions in this group.
                  </div>
                ) : (
                  <div className="grid-1 gap-3">
                    {group.map((action, actionIndex) => (
                      <div key={actionIndex} className="action-item glass-card p-3" style={{ border: '1px solid var(--border-color)' }}>
                        <div className="d-flex justify-between align-center mb-2">
                          <div className="badge">{action.type || 'New Action'}</div>
                          <button className="btn btn-icon btn-xs btn-outline-danger" onClick={() => removeAction(groupIndex, actionIndex)}>×</button>
                        </div>
                        {!action.type ? (
                          <ActionSelector onSelect={(type) => updateAction(groupIndex, actionIndex, { type })} />
                        ) : (
                          renderActionConfig(action, groupIndex, actionIndex)
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
              
              {groupIndex < scene.actions.length - 1 && (
                <div className="text-center mb-4">
                  <button className="btn btn-xs btn-outline mb-2" onClick={() => addActionGroupAfter(groupIndex)}>+ Add Intermediate Group</button>
                  <div style={{ height: '40px', width: '2px', background: 'var(--border-color)', margin: '0 auto' }}></div>
                </div>
              )}
            </React.Fragment>
          ))}
        </div>
      </div>
    </>
  );
}
