import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppContext } from '../context/AppContext.jsx';

export default function Scenes() {
  const { state } = useContext(AppContext);
  const navigate = useNavigate();
  const [scenes, setScenes] = useState([]);
  const [tags, setTags] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Filtering States
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedTags, setSelectedTags] = useState([]);
  const [orderDir, setOrderDir] = useState('asc'); // asc or desc

  // Search Debouncer
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(search);
    }, 300);
    return () => clearTimeout(handler);
  }, [search]);

  // Initial Data Fetching (Tags)
  useEffect(() => {
    let mounted = true;
    const fetchTags = async () => {
      try {
        const res = await state.httpClient.get('/api/v1/tag_scene');
        if (mounted && Array.isArray(res)) setTags(res);
      } catch (e) {
        console.error("Failed to fetch tags", e);
      }
    };
    fetchTags();
    return () => { mounted = false; };
  }, [state.httpClient]);

  // Main Data Fetching (Scenes)
  useEffect(() => {
    let mounted = true;
    const fetchScenes = async () => {
      try {
        setLoading(true);
        const params = {};
        if (debouncedSearch) params.search = debouncedSearch;
        if (selectedTags.length > 0) params.searchTags = selectedTags.join(',');
        if (orderDir) params.order_dir = orderDir;

        const res = await state.httpClient.get('/api/v1/scene', params);
        if (mounted) {
          setScenes(res || []);
          setLoading(false);
        }
      } catch (e) {
        console.error("Failed to fetch scenes", e);
        if (mounted) setLoading(false);
      }
    };
    fetchScenes();
    return () => { mounted = false; };
  }, [debouncedSearch, selectedTags, orderDir, state.httpClient]);

  const toggleScene = async (index) => {
    const scene = scenes[index];
    const newActiveState = !scene.active;
    
    // Optimistic UI update
    const newScenes = [...scenes];
    newScenes[index] = { ...scene, active: newActiveState };
    setScenes(newScenes);

    try {
      await state.httpClient.patch(`/api/v1/scene/${scene.selector}`, {
        active: newActiveState
      });
    } catch(e) {
      console.error(e);
      // Rollback
      const revertScenes = [...scenes];
      revertScenes[index] = { ...scene, active: !newActiveState };
      setScenes(revertScenes);
    }
  };

  const executeScene = async (selector) => {
    try {
      await state.httpClient.post(`/api/v1/scene/${selector}/start`);
    } catch (e) {
      console.error("Failed to execute scene", e);
    }
  };

  const handleTagToggle = (tagLabel) => {
    if (selectedTags.includes(tagLabel)) {
      setSelectedTags(selectedTags.filter(t => t !== tagLabel));
    } else {
      setSelectedTags([...selectedTags, tagLabel]);
    }
  };

  return (
    <>
      <header className="page-header">
        <h1>Scenes</h1>
        <button className="btn btn-primary" onClick={() => navigate('/dashboard/scene/new')}>New Scene</button>
      </header>

      <div className="page-body">
        {/* Filter Controls */}
        <div className="card glass-card mb-4 p-4 row g-3">
          <div className="col-md-6">
            <div className="search-bar w-100">
              <span className="search-icon">🔍</span>
              <input 
                type="text" 
                className="form-control" 
                placeholder="Search scenes..." 
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
          </div>
          <div className="col-md-3">
             <div className="dropdown w-100">
                <button className="btn btn-outline-secondary w-100 dropdown-toggle" type="button" data-bs-toggle="dropdown" aria-expanded="false">
                  {selectedTags.length > 0 ? `${selectedTags.length} Tags Selected` : 'Filter by Tags'}
                </button>
                <ul className="dropdown-menu w-100 p-2" style={{ maxHeight: '200px', overflowY: 'auto' }}>
                  {tags.length === 0 ? (
                    <li className="text-muted small text-center">No tags found</li>
                  ) : (
                    tags.map(tag => (
                      <li key={tag.id} className="dropdown-item p-0 mb-1">
                        <div className="form-check m-0 p-2 ps-4">
                          <input 
                            className="form-check-input" 
                            type="checkbox" 
                            id={`tag-${tag.id}`} 
                            checked={selectedTags.includes(tag.name)}
                            onChange={() => handleTagToggle(tag.name)}
                          />
                          <label className="form-check-label w-100" htmlFor={`tag-${tag.id}`}>
                            {tag.name}
                          </label>
                        </div>
                      </li>
                    ))
                  )}
                </ul>
              </div>
          </div>
          <div className="col-md-3">
            <select 
              className="form-select w-100" 
              value={orderDir} 
              onChange={e => setOrderDir(e.target.value)}
            >
              <option value="asc">A-Z</option>
              <option value="desc">Z-A</option>
            </select>
          </div>
        </div>

        {/* Scene List */}
        {loading ? (
          <div className="spinner-wrapper"><div className="spinner"></div></div>
        ) : scenes.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">🎬</div>
            <h3>No scenes found</h3>
            <p>{debouncedSearch || selectedTags.length > 0 ? 'No scenes match your search filters.' : "You haven't created any scenes yet."}</p>
            {!debouncedSearch && selectedTags.length === 0 && (
              <button className="btn btn-primary" onClick={() => navigate('/dashboard/scene/new')}>Create your first scene</button>
            )}
          </div>
        ) : (
          <div className="grid-2">
            {scenes.map((scene, i) => (
              <div key={scene.selector} className="card glass-card scene-card d-flex flex-column p-4">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <div className="scene-info">
                    <h3 style={{ margin: '0 0 4px 0' }}>{scene.name}</h3>
                    <p className="text-muted" style={{ margin: 0, fontSize: '0.9rem' }}>{scene.description || 'No description'}</p>
                  </div>
                  <label className="toggle-switch m-0">
                    <input 
                      type="checkbox" 
                      checked={scene.active} 
                      onChange={() => toggleScene(i)}
                    />
                    <span className="toggle-slider"></span>
                  </label>
                </div>
                
                <div className="d-flex align-items-center gap-2 mt-auto pt-2 border-top border-white-10">
                  <button 
                    className="btn btn-success btn-sm flex-grow-1"
                    onClick={() => executeScene(scene.selector)}
                    title="Start Scene"
                  >
                    ▶ Play
                  </button>
                  <button 
                    className="btn btn-outline-primary btn-sm flex-grow-1"
                    onClick={() => navigate(`/dashboard/scene/${scene.selector}/edit`)}
                  >
                    Edit
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
