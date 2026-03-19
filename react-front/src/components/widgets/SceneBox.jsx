import React, { useState, useEffect, useContext } from 'react';
import { AppContext } from '../../context/AppContext.jsx';

export default function SceneBox({ box }) {
  const { state } = useContext(AppContext);
  const [scenes, setScenes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [executing, setExecuting] = useState({});

  useEffect(() => {
    if (box.config && box.config.scenes && box.config.scenes.length > 0) {
      setLoading(true);
      state.httpClient.get('/api/v1/scene')
        .then(allScenes => {
          const filtered = allScenes.filter(s => box.config.scenes.includes(s.selector));
          setScenes(filtered);
        })
        .catch(console.error)
        .finally(() => setLoading(false));
    } else {
      setScenes([]);
      setLoading(false);
    }
  }, [box.config?.scenes, state.httpClient]);

  if (!box.config) return <div className="p-4 t-center text-muted">Widget unconfigured</div>;

  const executeScene = async (selector) => {
    try {
      setExecuting(prev => ({ ...prev, [selector]: true }));
      await state.httpClient.post(`/api/v1/scene/${selector}/start`);
      // Optional: Show success state
    } catch (e) {
      console.error('Failed to execute scene', e);
    } finally {
      setTimeout(() => {
        setExecuting(prev => ({ ...prev, [selector]: false }));
      }, 1000);
    }
  };

  if (loading) return <div className="p-4 t-center text-muted">Loading scenes...</div>;
  if (scenes.length === 0) return <div className="p-4 t-center text-muted">No scenes selected.</div>;

  return (
    <div className="scene-box">
      {box.config.name && (
        <div className="p-3" style={{ borderBottom: '1px solid var(--border-color)', fontWeight: '600' }}>
          {box.config.name}
        </div>
      )}
      <div className="p-2">
        {scenes.map(scene => (
          <div 
            key={scene.selector} 
            className="scene-row d-flex align-center justify-between p-2 mb-1"
            style={{ 
              borderRadius: '8px',
              transition: 'background 0.2s',
              cursor: 'pointer'
            }}
            onClick={() => !executing[scene.selector] && executeScene(scene.selector)}
          >
            <div className="d-flex align-center gap-3">
              <div className="scene-icon" style={{ 
                width: '32px', 
                height: '32px', 
                borderRadius: '8px', 
                background: 'rgba(255,255,255,0.05)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.2rem'
              }}>
                {scene.icon === 'fe fe-home' ? '🏠' : '🎬'}
              </div>
              <div style={{ fontWeight: '500' }}>{scene.name}</div>
            </div>
            <button 
              className={`btn btn-sm ${executing[scene.selector] ? 'btn-success' : 'btn-outline'}`}
              style={{ minWidth: '80px' }}
            >
              {executing[scene.selector] ? 'Running' : 'Run'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
