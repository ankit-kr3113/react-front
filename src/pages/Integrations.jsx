import React, { useState, useEffect, useContext, useMemo } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AppContext } from '../context/AppContext.jsx';
import { integrations, integrationsByType, categories } from '../config/integrations.js';

export default function Integrations() {
  const navigate = useNavigate();
  const location = useLocation();
  const { state } = useContext(AppContext);
  
  const [searchKeyword, setSearchKeyword] = useState('');
  const [orderDir, setOrderDir] = useState('asc');
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);

  // Extract category from URL
  const pathParts = location.pathname.split('/');
  // /dashboard/integration or /dashboard/integration/:category
  const validTabs = ['device', 'weather', 'communication', 'favorites'];
  const currentTab = pathParts[3] && !validTabs.includes(pathParts[3]) ? 'all' : (pathParts[3] || 'all');

  useEffect(() => {
    const loadFavorites = async () => {
      try {
        setLoading(true);
        if (state.httpClient) {
          const result = await state.httpClient.get('/api/v1/user/variable/INTEGRATION_FAVORITES');
          const favs = JSON.parse(result.value);
          setFavorites(favs || []);
        }
      } catch (e) {
        // Variable not found
        setFavorites([]);
      } finally {
        setLoading(false);
      }
    };
    if (state.user) {
      loadFavorites();
    }
  }, [state.httpClient, state.user]);

  const toggleFavorite = async (e, key) => {
    e.preventDefault();
    e.stopPropagation();
    const newFavorites = favorites.includes(key)
      ? favorites.filter(k => k !== key)
      : [...favorites, key];
      
    // Optimistic UI update
    setFavorites(newFavorites);

    try {
      await state.httpClient.post('/api/v1/user/variable/INTEGRATION_FAVORITES', {
        value: JSON.stringify(newFavorites)
      });
    } catch (err) {
      console.error('Failed to save favorites', err);
      // Revert on error
      setFavorites(favorites);
    }
  };

  const filteredIntegrations = useMemo(() => {
    let list = integrations;
    
    // Filter by Category
    if (currentTab === 'favorites') {
      list = integrations.filter(i => favorites.includes(i.key));
    } else if (currentTab !== 'all') {
      list = integrationsByType[currentTab] || [];
    }

    // Role-based filtering if needed (for simplicity, assumed available to all in this iteration as React didn't implement it initially, but easily addable)
    // if (state.user?.role !== 'admin') { ... }

    // Search filter
    if (searchKeyword) {
      const kw = searchKeyword.toLowerCase();
      list = list.filter(i => 
        i.key.toLowerCase().includes(kw) || 
        (i.name && i.name.toLowerCase().includes(kw)) ||
        (i.description && i.description.toLowerCase().includes(kw))
      );
    }

    // Sort order
    list = [...list].sort((a, b) => {
      const nameA = a.name || a.key;
      const nameB = b.name || b.key;
      if (orderDir === 'asc') return nameA.localeCompare(nameB);
      return nameB.localeCompare(nameA);
    });

    // Append isFavorite
    return list.map(i => ({ ...i, isFavorite: favorites.includes(i.key) }));
  }, [currentTab, searchKeyword, orderDir, favorites]);

  if (loading && favorites.length === 0 && currentTab === 'favorites') {
     // Allow it to load silently if non-favorites, avoiding full screen spinner on fast swaps
  }

  return (
    <div className="page">
      <div className="page-main">
        <div className="my-3 my-md-5">
          <div className="container">
            {/* Header matches Preact's CardFilter logic */}
            <div className="page-header d-flex justify-between align-center flex-wrap mb-4">
              <div>
                <h1 className="page-title mb-0" style={{ fontSize: '1.5rem', fontWeight: 600 }}>Integrations</h1>
                <div className="page-subtitle text-muted" style={{ fontSize: '0.9rem' }}>
                  Showing {filteredIntegrations.length} integrations (out of {integrations.length})
                </div>
              </div>
              
              <div className="page-options d-flex align-center gap-2 mt-2 mt-md-0">
                <select 
                  className="form-control custom-select w-auto glass-input"
                  value={orderDir}
                  onChange={e => setOrderDir(e.target.value)}
                >
                  <option value="asc">A-Z</option>
                  <option value="desc">Z-A</option>
                </select>
                <div className="input-icon ml-2" style={{ position: 'relative' }}>
                  <span className="input-icon-addon" style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)' }}>🔍</span>
                  <input 
                    type="text" 
                    className="form-control glass-input" 
                    placeholder="Search..." 
                    style={{ paddingLeft: '35px' }}
                    value={searchKeyword}
                    onChange={e => setSearchKeyword(e.target.value)}
                  />
                </div>
              </div>
            </div>
            
            <div className="row">
              {/* IntegrationMenu (Sidebar) */}
              <div className="col-lg-3 mb-4">
                <div className="list-group list-group-transparent mb-0 glass-card p-2">
                  <Link
                    to="/dashboard/integration"
                    className={`list-group-item list-group-item-action d-flex align-items-center rounded ${currentTab === 'all' ? 'active bg-primary text-white' : 'text-muted'}`}
                    style={{ border: 'none', padding: '10px 16px' }}
                  >
                    <span className="icon mr-3" style={{ opacity: 0.7 }}>#</span>
                    <span className="ml-2">All</span>
                  </Link>
                  <Link
                    to="/dashboard/integration/favorites"
                    className={`list-group-item list-group-item-action d-flex align-items-center rounded mt-1 ${currentTab === 'favorites' ? 'active bg-primary text-white' : 'text-muted'}`}
                    style={{ border: 'none', padding: '10px 16px' }}
                  >
                    <span className="icon mr-3" style={{ opacity: 0.7 }}>⭐</span>
                    <span className="ml-2">Favorites</span>
                  </Link>
                  {categories.filter(c => c.type !== 'all').map(category => (
                    <Link
                      key={category.type}
                      to={`/dashboard/integration/${category.type}`}
                      className={`list-group-item list-group-item-action d-flex align-items-center rounded mt-1 ${currentTab === category.type ? 'active bg-primary text-white' : 'text-muted'}`}
                      style={{ border: 'none', padding: '10px 16px' }}
                    >
                      <span className="icon mr-3" style={{ opacity: 0.7 }}>{category.icon}</span>
                      <span className="ml-2">{category.label}</span>
                    </Link>
                  ))}
                </div>
              </div>
              
              {/* IntegrationCategory Cards (Grid) */}
              <div className="col-lg-9">
                <div className="row row-cards">
                  {filteredIntegrations.map(integration => (
                    <div className="col-sm-6 col-lg-4 mb-4" key={integration.key}>
                      <div className="card glass-card h-100 d-flex flex-column" style={{ overflow: 'hidden' }}>
                        <div 
                          className="card-img-container position-relative" 
                          style={{ background: 'rgba(255,255,255,0.05)', height: '140px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
                          onClick={() => navigate(`/dashboard/integration/${integration.type}/${integration.link || integration.key}`)}
                        >
                          {integration.img ? (
                            <img
                              className={`card-img-top ${integration.invertInDarkMode ? 'keep-dark' : ''} ${integration.whiteBackground ? 'bg-white p-2 rounded' : ''}`}
                              src={integration.img}
                              alt={integration.name || integration.key}
                              style={{ maxHeight: '90px', maxWidth: '80%', objectFit: 'contain' }}
                            />
                          ) : (
                            <div style={{ fontSize: '4rem' }}>{integration.icon}</div>
                          )}
                        </div>
                        <div className="card-body d-flex flex-column p-3 flex-grow-1">
                          <h4 className="d-flex align-items-center justify-content-between mb-2 mt-0" style={{ fontSize: '1.2rem', fontWeight: 600 }}>
                            <Link to={`/dashboard/integration/${integration.type}/${integration.link || integration.key}`} className="text-inherit" style={{ textDecoration: 'none', color: 'inherit' }}>
                              {integration.name || integration.key.charAt(0).toUpperCase() + integration.key.slice(1)}
                            </Link>
                            <button
                              type="button"
                              className="btn btn-icon btn-sm"
                              onClick={(e) => toggleFavorite(e, integration.key)}
                              style={{ border: 'none', background: 'transparent', color: integration.isFavorite ? '#f1c40f' : 'var(--text-muted)' }}
                            >
                              <svg width="24" height="24" viewBox="0 0 24 24" fill={integration.isFavorite ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                              </svg>
                            </button>
                          </h4>
                          <div className="text-muted" style={{ fontSize: '0.9rem', lineHeight: 1.4 }}>
                            {integration.description || `Manage your ${integration.name || integration.key} devices and settings.`}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                  
                  {filteredIntegrations.length === 0 && !loading && (
                    <div className="col-12">
                      <div className="text-center mt-6 text-muted py-5">
                        <div style={{ fontSize: '4rem', marginBottom: '1rem', opacity: 0.5 }}>🧩</div>
                        <h3 style={{ fontWeight: 500 }}>No integrations found</h3>
                        <p>Try adjusting your search criteria or changing the category.</p>
                      </div>
                    </div>
                  )}
                  {loading && filteredIntegrations.length === 0 && (
                     <div className="col-12 text-center py-5">
                       <div className="spinner"></div>
                     </div>
                  )}
                </div>
              </div>
              
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
