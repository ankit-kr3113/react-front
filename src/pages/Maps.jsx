import React, { useState, useEffect, useContext, useRef, useCallback, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AppContext } from '../context/AppContext.jsx';
import leaflet from 'leaflet';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import 'leaflet/dist/leaflet.css';

dayjs.extend(relativeTime);

const mapStyles = `
  .map-layout {
    display: flex;
    gap: 1.5rem;
    height: calc(100vh - 140px);
  }
  .map-sidebar {
    width: 350px;
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
    overflow-y: auto;
  }
  .map-container {
    flex-grow: 1;
    border-radius: 20px;
    overflow: hidden;
    position: relative;
    border: 1px solid rgba(255, 255, 255, 0.1);
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
  }
  .leaflet-container {
    background: #1a1c1e !important;
  }
  .user-marker-icon {
    border-radius: 50%;
    border: 3px solid var(--primary-color);
    box-shadow: 0 0 10px rgba(var(--primary-rgb), 0.5);
    background: white;
    object-fit: cover;
  }
  .house-marker-icon {
    filter: drop-shadow(0 0 5px rgba(255, 255, 255, 0.5));
  }
  .map-layer-controls {
    display: flex;
    gap: 0.5rem;
    flex-wrap: wrap;
  }
  @media (max-width: 991px) {
    .map-layout {
      flex-direction: column;
      height: auto;
    }
    .map-sidebar {
      width: 100%;
      height: 400px;
    }
    .map-container {
      height: 500px;
    }
  }
`;

const DEFAULT_COORDS = [48.8583, 2.2945];

const getMessages = (lang) => {
  if (lang === 'fr') {
    return {
      title: 'Cartographie',
      description: 'Suivez les utilisateurs et gérez les zones d\'automatisation.',
      users: 'Utilisateurs',
      houses: 'Maisons',
      areas: 'Zones',
      activeUsers: 'Utilisateurs Actifs',
      automationZones: 'Zones d\'Automatisation',
      noUsers: 'Aucun utilisateur trouvé.',
      noAreas: 'Aucune zone configurée.',
      newZone: '+ Nouvelle',
      zoneDescription: 'Les zones déclenchent des actions quand un utilisateur y entre ou en sort.',
      radiusSuffix: 'm de rayon',
      seen: 'Vu',
      unknown: 'Inconnu',
      clickToCenter: 'Cliquez pour centrer'
    };
  }
  return {
    title: 'Maps',
    description: 'Track users and manage automation zones.',
    users: 'Users',
    houses: 'Houses',
    areas: 'Zones',
    activeUsers: 'Active Users',
    automationZones: 'Automation Zones',
    noUsers: 'No users found.',
    noAreas: 'No zones configured.',
    newZone: '+ New',
    zoneDescription: 'Zones trigger actions when users enter or leave them.',
    radiusSuffix: 'm radius',
    seen: 'Seen',
    unknown: 'Unknown',
    clickToCenter: 'Click to center'
  };
};

export default function Maps() {
  const { state } = useContext(AppContext);
  const navigate = useNavigate();
  const mapRef = useRef(null);
  const leafletMapRef = useRef(null);
  const markersRef = useRef({ users: {}, houses: {}, areas: {} });

  const [users, setUsers] = useState([]);
  const [houses, setHouses] = useState([]);
  const [areas, setAreas] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [showUsers, setShowUsers] = useState(true);
  const [showHouses, setShowHouses] = useState(true);
  const [showAreas, setShowAreas] = useState(true);

  const t = useMemo(() => getMessages(state.user?.language || 'en'), [state.user?.language]);

  const initMap = useCallback(() => {
    if (leafletMapRef.current) return leafletMapRef.current;
    if (!mapRef.current) return null;

    const map = leaflet.map(mapRef.current).setView(DEFAULT_COORDS, 2);
    leafletMapRef.current = map;

    // Detect theme (simple check for dark mode)
    const isDarkMode = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    const tileStyle = isDarkMode ? 'dark_all' : 'light_all';
    const tileUrl = `https://{s}.basemaps.cartocdn.com/${tileStyle}/{z}/{x}/{y}.png`;
    
    leaflet.tileLayer(tileUrl, {
      attribution: '&copy; OpenStreetMap &copy; CartoDB',
      subdomains: 'abcd',
      maxZoom: 19
    }).addTo(map);

    return map;
  }, []);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const [usersRes, housesRes, areasRes] = await Promise.all([
        state.httpClient.get('/api/v1/user?fields=id,firstname,selector,picture,last_latitude,last_longitude,last_altitude,last_accuracy,last_location_changed'),
        state.httpClient.get('/api/v1/house'),
        state.httpClient.get('/api/v1/area')
      ]);
      setUsers(usersRes);
      setHouses(housesRes);
      setAreas(areasRes);
    } catch (e) {
      console.error('Failed to fetch map data', e);
    } finally {
      setLoading(false);
    }
  }, [state.httpClient]);

  useEffect(() => {
    initMap();
    fetchData();

    const handleLocationUpdate = (event) => {
      setUsers(prev => prev.map(u => u.id === event.id ? {
        ...u,
        last_latitude: event.last_latitude,
        last_longitude: event.last_longitude,
        last_location_changed: event.last_location_changed
      } : u));
    };

    if (state.session?.dispatcher) {
      state.session.dispatcher.addListener('location.new', handleLocationUpdate);
    }

    return () => {
      if (state.session?.dispatcher) {
        state.session.dispatcher.removeListener('location.new', handleLocationUpdate);
      }
      if (leafletMapRef.current) {
        leafletMapRef.current.remove();
        leafletMapRef.current = null;
      }
    };
  }, [initMap, fetchData, state.session]);

  const updateMarkers = useCallback(() => {
    const map = leafletMapRef.current;
    if (!map) return;

    // Clear existing transient markers
    Object.values(markersRef.current.users).forEach(m => m.remove());
    Object.values(markersRef.current.houses).forEach(m => m.remove());
    Object.values(markersRef.current.areas).forEach(m => m.remove());
    
    markersRef.current = { users: {}, houses: {}, areas: {} };
    const allMarkers = [];

    // Houses
    if (showHouses) {
      houses.forEach(house => {
        if (house.latitude && house.longitude) {
          const marker = leaflet.marker([house.latitude, house.longitude], {
            icon: leaflet.icon({
              iconUrl: '/assets/images/home-icon.png',
              iconSize: [40, 40],
              className: 'house-marker-icon'
            })
          }).addTo(map).bindPopup(`<b>${house.name}</b>`);
          markersRef.current.houses[house.id] = marker;
          allMarkers.push(marker);
        }
      });
    }

    // Users
    if (showUsers) {
      users.forEach(user => {
        if (user.last_latitude && user.last_longitude) {
          const marker = leaflet.marker([user.last_latitude, user.last_longitude], {
            icon: leaflet.icon({
              iconUrl: user.picture || '/assets/icons/android-icon-192x192.png',
              iconSize: [40, 40],
              className: 'user-marker-icon'
            }),
            zIndexOffset: 1000
          }).addTo(map).bindPopup(`
            <div class="text-center">
              <b>${user.firstname}</b><br/>
              <span class="small text-muted">${t.seen} ${dayjs(user.last_location_changed).fromNow()}</span>
            </div>
          `);
          markersRef.current.users[user.id] = marker;
          allMarkers.push(marker);
        }
      });
    }

    // Areas
    if (showAreas) {
      areas.forEach(area => {
        const circle = leaflet.circle([area.latitude, area.longitude], {
          radius: area.radius,
          color: area.color || 'var(--primary-color)',
          fillColor: area.color || 'var(--primary-color)',
          fillOpacity: 0.2
        }).addTo(map).bindTooltip(area.name);
        markersRef.current.areas[area.id] = circle;
        allMarkers.push(circle);
      });
    }

    if (allMarkers.length > 0 && !window.__map_fitted) {
      const group = leaflet.featureGroup(allMarkers);
      map.fitBounds(group.getBounds(), { padding: [100, 100], maxZoom: 16 });
      window.__map_fitted = true;
    }
  }, [users, houses, areas, showUsers, showHouses, showAreas, t]);

  useEffect(() => {
    updateMarkers();
  }, [updateMarkers]);

  const flyTo = (lat, lng, zoom = 16) => {
    if (leafletMapRef.current && lat && lng) {
      leafletMapRef.current.flyTo([lat, lng], zoom);
    }
  };

  return (
    <>
      <style>{mapStyles}</style>
      {loading && users.length === 0 && (
         <div className="position-absolute w-100 h-100 d-flex align-center justify-center bg-dark" style={{ zIndex: 9999, top: 0, left: 0, opacity: 0.8 }}>
             <div className="spinner"></div>
         </div>
      )}
      <div className="animate-fade-in p-4 h-full">
        <div className="d-flex justify-between align-center mb-4">
            <div>
                <h2 className="m-0" style={{ fontWeight: 600 }}>{t.title}</h2>
                <p className="text-muted m-0 small">{t.description}</p>
            </div>
            <div className="map-layer-controls">
                <button 
                    className={`badge border-0 rounded-pill px-3 py-2 cursor-pointer transition-all ${showUsers ? 'bg-primary-soft text-primary' : 'bg-dark-soft text-muted opacity-50'}`}
                    onClick={() => setShowUsers(!showUsers)}
                >
                    <span className="me-2">👥</span> {t.users}
                </button>
                <button 
                    className={`badge border-0 rounded-pill px-3 py-2 cursor-pointer transition-all ${showHouses ? 'bg-primary-soft text-primary' : 'bg-dark-soft text-muted opacity-50'}`}
                    onClick={() => setShowHouses(!showHouses)}
                >
                    <span className="me-2">🏠</span> {t.houses}
                </button>
                <button 
                    className={`badge border-0 rounded-pill px-3 py-2 cursor-pointer transition-all ${showAreas ? 'bg-primary-soft text-primary' : 'bg-dark-soft text-muted opacity-50'}`}
                    onClick={() => setShowAreas(!showAreas)}
                >
                    <span className="me-2">📍</span> {t.areas}
                </button>
            </div>
        </div>

        <div className="map-layout">
          <div className="map-sidebar">
            <div className="glass-card border-0 p-4">
              <h4 className="mb-3 d-flex align-center gap-2">
                 <span>👥</span> {t.activeUsers}
              </h4>
              <div className="d-flex flex-column gap-3">
                {users.length === 0 ? <p className="text-muted small m-0 text-center py-4">{t.noUsers}</p> : null}
                {users.map(user => (
                  <div 
                    key={user.id} 
                    className="d-flex align-center justify-between p-2 rounded-xl transition-all hover:bg-white-5 cursor-pointer"
                    onClick={() => flyTo(user.last_latitude, user.last_longitude)}
                  >
                    <div className="d-flex align-center gap-3">
                      <div className="avatar-wrapper" style={{ width: '40px', height: '40px' }}>
                         <img src={user.picture || '/assets/icons/android-icon-192x192.png'} alt={user.firstname} className="w-full h-full object-cover rounded-circle border border-white-10" />
                      </div>
                      <div>
                        <div className="font-weight-medium">{user.firstname}</div>
                        <div className="small text-muted d-flex align-center gap-1">
                          {user.last_location_changed ? (
                             <>
                                <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--success-color)' }}></span>
                                {dayjs(user.last_location_changed).fromNow()}
                             </>
                          ) : (
                             <>
                                <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--gray-500)' }}></span>
                                {t.unknown}
                             </>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="glass-card border-0 p-4 flex-grow-1 d-flex flex-column">
              <div className="d-flex justify-between align-center mb-3 flex-wrap gap-2">
                <h4 className="m-0 d-flex align-center gap-2">
                    <span>📍</span> {t.automationZones}
                </h4>
                <Link to="/dashboard/maps/area/new" className="badge bg-primary-soft text-primary border-0 text-decoration-none px-2 py-1 rounded">
                    {t.newZone}
                </Link>
              </div>
              <p className="text-muted small mb-3">{t.zoneDescription}</p>
              
              <div className="d-flex flex-column gap-2 overflow-y-auto pr-2" style={{ maxHeight: '300px' }}>
                {areas.length === 0 ? <p className="text-muted small m-0 text-center py-4">{t.noAreas}</p> : null}
                {areas.map(area => (
                  <div 
                    key={area.id} 
                    className="d-flex justify-between align-center p-3 rounded-xl bg-dark-soft border border-white-5 transition-all hover:border-primary-30"
                  >
                    <div 
                        className="d-flex align-center gap-3 cursor-pointer flex-grow-1"
                        onClick={() => flyTo(area.latitude, area.longitude)}
                    >
                      <div 
                        style={{ width: '16px', height: '16px', borderRadius: '50%', backgroundColor: area.color || 'var(--primary-color)' }}
                      ></div>
                      <div>
                        <div className="font-weight-medium">{area.name}</div>
                        <div className="small text-muted">{area.radius}{t.radiusSuffix}</div>
                      </div>
                    </div>
                    <button 
                        className="btn btn-sm btn-circle btn-outline-primary"
                        onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/dashboard/maps/area/edit/${area.selector}`);
                        }}
                    >
                        ✎
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="map-container" ref={mapRef}>
          </div>
        </div>
      </div>
    </>
  );
}
