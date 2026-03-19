import React, { useState, useEffect, useContext } from 'react';
import { AppContext } from '../../context/AppContext.jsx';

export default function EditSceneBox({ box, onUpdate }) {
  const { state } = useContext(AppContext);
  const [scenes, setScenes] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    state.httpClient.get('/api/v1/scene')
      .then(setScenes)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [state.httpClient]);

  const updateConfig = (key, value) => {
    onUpdate({ ...box, [key]: value });
  };

  const toggleScene = (selector) => {
    const currentScenes = box.scenes || [];
    let newScenes;
    if (currentScenes.includes(selector)) {
      newScenes = currentScenes.filter(s => s !== selector);
    } else {
      newScenes = [...currentScenes, selector];
    }
    updateConfig('scenes', newScenes);
  };

  return (
    <div className="p-3">
      <div className="form-group">
        <label className="form-label">Widget Title</label>
        <input 
          type="text" 
          className="form-control" 
          value={box.name || ''} 
          onChange={e => updateConfig('name', e.target.value)}
          placeholder="e.g. Favorite Scenes"
        />
      </div>

      <div className="form-group mb-0">
        <label className="form-label">Select Scenes</label>
        {loading && <div className="spinner-sm mb-2"></div>}
        <div className="features-checklist glass-card p-2" style={{ maxHeight: '200px', overflowY: 'auto' }}>
          {scenes.map(scene => (
            <label key={scene.selector} className="d-flex align-center gap-2 py-1" style={{ cursor: 'pointer' }}>
              <input 
                type="checkbox" 
                checked={(box.scenes || []).includes(scene.selector)}
                onChange={() => toggleScene(scene.selector)}
              />
              <span style={{ fontSize: '0.85rem' }}>{scene.name}</span>
            </label>
          ))}
          {scenes.length === 0 && !loading && <div className="text-muted p-2">No scenes found</div>}
        </div>
      </div>
    </div>
  );
}
