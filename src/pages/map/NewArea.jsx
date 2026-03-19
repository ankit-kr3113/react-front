import React, { useState, useEffect, useContext, useRef, useCallback, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { AppContext } from '../../context/AppContext.jsx';
import leaflet from 'leaflet';
import 'leaflet/dist/leaflet.css';
import ColorPicker from './ColorPicker.jsx';

const DEFAULT_COORDS = [48.8583, 2.2945];

const getMessages = (lang) => {
  if (lang === 'fr') {
    return {
      backToMap: '← Retour à la carte',
      createTitle: 'Créer une nouvelle zone',
      editTitle: 'Modifier la zone',
      description: 'Définissez une zone géographique pour l\'automatisation comme "Maison" ou "Travail".',
      nameLabel: 'Nom de la zone',
      namePlaceholder: 'ex: Maison, Bureau...',
      radiusLabel: 'Rayon (mètres)',
      colorLabel: 'Couleur de la zone',
      clickMapCenter: 'Cliquez sur la carte pour définir le centre',
      createButton: 'Créer la zone',
      updateButton: 'Mettre à jour la zone',
      deleteButton: 'Supprimer cette zone',
      deleteConfirm: 'Êtes-vous sûr de vouloir supprimer cette zone ?',
      errorLocation: 'Veuillez sélectionner un emplacement sur la carte.',
      errorSave: 'Échec de l\'enregistrement de la zone.',
      errorDelete: 'Échec de la suppression de la zone.',
      errorLoad: 'Impossible de charger les détails de la zone.'
    };
  }
  return {
    backToMap: '← Back to Map',
    createTitle: 'Create New Zone',
    editTitle: 'Edit Zone',
    description: 'Define a geographical area for automation like "Home" or "Work".',
    nameLabel: 'Zone Name',
    namePlaceholder: 'e.g. Home, Office...',
    radiusLabel: 'Radius (meters)',
    colorLabel: 'Zone Color',
    clickMapCenter: 'Click map to set center',
    createButton: 'Create Zone',
    updateButton: 'Update Zone',
    deleteButton: 'Delete this zone',
    deleteConfirm: 'Are you sure you want to delete this zone?',
    errorLocation: 'Please select a location on the map.',
    errorSave: 'Failed to save area.',
    errorDelete: 'Failed to delete area.',
    errorLoad: 'Could not load area details.'
  };
};

export default function NewArea() {
  const { selector } = useParams();
  const navigate = useNavigate();
  const { state } = useContext(AppContext);
  
  const [name, setName] = useState('');
  const [radius, setRadius] = useState(20);
  const [color, setColor] = useState('#3498db');
  const [latitude, setLatitude] = useState(null);
  const [longitude, setLongitude] = useState(null);
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [houses, setHouses] = useState([]);

  const mapRef = useRef(null);
  const leafletMapRef = useRef(null);
  const circleRef = useRef(null);
  const houseMarkersRef = useRef({});

  const t = useMemo(() => getMessages(state.user?.language || 'en'), [state.user?.language]);

  const initMap = useCallback(() => {
    if (leafletMapRef.current) return;
    if (!mapRef.current) return;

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

    map.on('click', (e) => {
      setLatitude(e.latlng.lat);
      setLongitude(e.latlng.lng);
    });
  }, []);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const housesRes = await state.httpClient.get('/api/v1/house');
      setHouses(housesRes);

      if (selector) {
        const areaRes = await state.httpClient.get(`/api/v1/area/${selector}`);
        setName(areaRes.name);
        setRadius(areaRes.radius);
        setColor(areaRes.color);
        setLatitude(areaRes.latitude);
        setLongitude(areaRes.longitude);
        
        if (leafletMapRef.current) {
          leafletMapRef.current.setView([areaRes.latitude, areaRes.longitude], 16);
        }
      } else if (housesRes.length > 0) {
        const firstHouse = housesRes.find(h => h.latitude && h.longitude);
        if (firstHouse && leafletMapRef.current) {
          leafletMapRef.current.setView([firstHouse.latitude, firstHouse.longitude], 16);
        }
      }
    } catch (e) {
      console.error('Failed to fetch area data', e);
      setError(t.errorLoad);
    } finally {
      setLoading(false);
    }
  }, [state.httpClient, selector, t.errorLoad]);

  useEffect(() => {
    initMap();
    fetchData();
    return () => {
      if (leafletMapRef.current) {
        leafletMapRef.current.remove();
        leafletMapRef.current = null;
      }
    };
  }, [initMap, fetchData]);

  useEffect(() => {
    const map = leafletMapRef.current;
    if (!map) return;

    if (latitude && longitude) {
      if (circleRef.current) {
        circleRef.current.setLatLng([latitude, longitude]);
        circleRef.current.setRadius(radius);
        circleRef.current.setStyle({ color, fillColor: color });
      } else {
        circleRef.current = leaflet.circle([latitude, longitude], {
          radius: radius,
          color: color,
          fillColor: color,
          fillOpacity: 0.2
        }).addTo(map);
      }
    }

    houses.forEach(house => {
      if (house.latitude && house.longitude && !houseMarkersRef.current[house.id]) {
        const marker = leaflet.marker([house.latitude, house.longitude], {
          icon: leaflet.icon({
            iconUrl: '/assets/images/home-icon.png',
            iconSize: [32, 32],
            className: 'house-marker-icon'
          })
        }).addTo(map).bindPopup(house.name);
        houseMarkersRef.current[house.id] = marker;
      }
    });
  }, [latitude, longitude, radius, color, houses]);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!latitude || !longitude) {
      setError(t.errorLocation);
      return;
    }

    setLoading(true);
    try {
      const payload = { name, radius, color, latitude, longitude };
      if (selector) {
        await state.httpClient.patch(`/api/v1/area/${selector}`, payload);
      } else {
        await state.httpClient.post('/api/v1/area', payload);
      }
      navigate('/dashboard/maps');
    } catch (e) {
      setError(t.errorSave);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm(t.deleteConfirm)) return;
    setLoading(true);
    try {
      await state.httpClient.delete(`/api/v1/area/${selector}`);
      navigate('/dashboard/maps');
    } catch (e) {
      setError(t.errorDelete);
      setLoading(false);
    }
  };

  return (
    <div className="animate-fade-in p-4 max-w-4xl mx-auto">
      <div className="mb-4">
        <Link to="/dashboard/maps" className="btn btn-sm glass-card border-0 mb-4">
          {t.backToMap}
        </Link>
        <h2 className="m-0" style={{ fontWeight: 600 }}>{selector ? t.editTitle : t.createTitle}</h2>
        <p className="text-muted small">{t.description}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-card border-0 p-4 h-fit-content">
          <form onSubmit={handleSave}>
            <div className="mb-4">
              <label className="form-label small text-muted">{t.nameLabel}</label>
              <input 
                type="text" 
                className="form-control glass-input" 
                value={name} 
                onChange={e => setName(e.target.value)} 
                placeholder={t.namePlaceholder}
                required
              />
            </div>

            <div className="mb-4">
              <label className="form-label small text-muted d-flex justify-between">
                <span>{t.radiusLabel}</span>
                <span className="badge bg-primary-soft text-primary">{radius}m</span>
              </label>
              <input 
                type="range" 
                className="form-range custom-range" 
                min="5" 
                max="1000" 
                step="5"
                value={radius} 
                onChange={e => setRadius(parseInt(e.target.value))} 
              />
              <div className="d-flex justify-between small text-muted mt-1">
                <span>5m</span>
                <span>1km</span>
              </div>
            </div>

            <div className="mb-4">
              <label className="form-label small text-muted">{t.colorLabel}</label>
              <ColorPicker value={color} setColor={setColor} />
            </div>

            {error && <div className="alert alert-danger py-2 mb-4">{error}</div>}

            <div className="d-grid gap-2 mt-6">
              <button 
                type="submit" 
                className={`btn btn-primary rounded-pill py-2 shadow-primary ${loading ? 'loading' : ''}`}
                disabled={loading}
              >
                {selector ? t.updateButton : t.createButton}
              </button>
              {selector && (
                <button 
                  type="button" 
                  onClick={handleDelete}
                  className="btn btn-link text-danger btn-sm mt-2 opacity-70 hover:opacity-100"
                >
                  {t.deleteButton}
                </button>
              )}
            </div>
          </form>
        </div>

        <div className="glass-card border-0 p-0 overflow-hidden" style={{ minHeight: '400px' }}>
          <div ref={mapRef} style={{ width: '100%', height: '100%' }}></div>
          <div className="absolute top-0 right-0 m-3 z-1000">
             <div className="badge bg-dark-soft backdrop-blur-md border border-white-10 px-3 py-2 rounded-pill">
                {t.clickMapCenter}
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}
