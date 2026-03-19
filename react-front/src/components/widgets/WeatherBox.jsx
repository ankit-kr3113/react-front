import React, { useState, useEffect, useContext } from 'react';
import { AppContext } from '../../context/AppContext.jsx';

const BOX_REFRESH_INTERVAL_MS = 30 * 60 * 1000;

export default function WeatherBox({ box, x, y }) {
  const { state } = useContext(AppContext);
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchWeather = async () => {
    if (!box || !box.selector) return;
    try {
      setLoading(true);
      setError(null);
      const res = await state.httpClient.get(`/api/v1/house/${box.house}/weather`);
      // Add formatting for UI parity 
      const formattedDate = new Date(res.datetime).toLocaleDateString('en-US', { day: 'numeric', month: 'short' });
      res.datetime_beautiful = formattedDate;
      if (res.hours) {
        res.hours.forEach(h => {
          h.datetime_beautiful = new Date(h.datetime).getHours();
        });
      }
      if (res.days) {
        res.days.shift();
        res.days.forEach(d => {
          d.datetime_beautiful = new Date(d.datetime).toLocaleDateString('en-US', { weekday: 'long' });
        });
      }
      setWeather(res);
    } catch (e) {
      console.error('Failed to fetch weather', e);
      setError('Failed to load weather');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWeather();
    const interval = setInterval(fetchWeather, BOX_REFRESH_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [box.selector, x, y, state.httpClient]);

  if (loading && !weather) {
    return (
      <div className="dashboard-box glass-card">
        <div className="box-title">Weather</div>
        <div className="spinner-wrapper"><div className="spinner" style={{ width: '20px', height: '20px' }}></div></div>
      </div>
    );
  }

  if (error && !weather) {
    return (
        <div className="dashboard-box glass-card">
          <div className="box-title">Weather</div>
          <div className="alert alert-danger" style={{ fontSize: '0.8rem' }}>{error}</div>
        </div>
      );
  }

  if (!weather) return null;

  const displayModes = box.params || {}; // Assuming params holds display choices like Preact's modes

  return (
    <div className="dashboard-box glass-card">
      <div className="box-title">Weather - {weather.house?.name}</div>
      
      <div className="d-flex justify-between align-center">
        <div>
          <div style={{ fontSize: '2.5rem', fontWeight: '700', lineHeight: 1 }}>
            {Math.round(weather.temperature)}°
            <span style={{ fontSize: '1rem', fontWeight: '500', marginLeft: '4px' }}>
              {weather.units === 'si' ? 'C' : 'F'}
            </span>
          </div>
          <div className="text-muted" style={{ fontSize: '0.9rem', marginTop: '4px' }}>
            {weather.datetime_beautiful}
          </div>
        </div>
        <div style={{ fontSize: '3rem' }}>
            {/* Map Preact icons to emojis or similar for now, or use feather icons if available */}
            {getWeatherEmoji(weather.weatherIcon)}
        </div>
      </div>

      {(displayModes.advancedWeather) && (
        <div className="d-flex gap-4 mt-4" style={{ fontSize: '0.85rem' }}>
          <div className="d-flex align-center gap-1">
            <span>💧</span> {weather.humidity}%
          </div>
          <div className="d-flex align-center gap-1">
            <span>🌬️</span> {weather.wind_speed} {weather.units === 'si' ? 'm/s' : 'mph'}
          </div>
        </div>
      )}

      {displayModes.hourlyForecast && weather.hours && (
        <div className="mt-4 pt-4" style={{ borderTop: '1px solid var(--border-color)', display: 'flex', overflowX: 'auto', gap: '16px' }}>
          {weather.hours.slice(0, 8).map((hour, i) => (
            <div key={i} className="text-center" style={{ minWidth: '40px' }}>
              <div className="text-muted" style={{ fontSize: '0.7rem' }}>{hour.datetime_beautiful}h</div>
              <div style={{ fontSize: '1.2rem', margin: '4px 0' }}>{getWeatherEmoji(hour.weatherIcon)}</div>
              <div style={{ fontWeight: '600', fontSize: '0.8rem' }}>{Math.round(hour.temperature)}°</div>
            </div>
          ))}
        </div>
      )}

      {displayModes.dailyForecast && weather.days && (
        <div className="mt-4 pt-4" style={{ borderTop: '1px solid var(--border-color)' }}>
          {weather.days.map((day, i) => (
            <div key={i} className="d-flex justify-between align-center mb-2" style={{ fontSize: '0.85rem' }}>
              <div style={{ width: '80px' }}>{day.datetime_beautiful}</div>
              <div style={{ fontSize: '1.2rem' }}>{getWeatherEmoji(day.weatherIcon)}</div>
              <div style={{ fontWeight: '600' }}>
                {Math.round(day.temperature_min)}° / {Math.round(day.temperature_max)}°
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function getWeatherEmoji(icon) {
  const iconMap = {
    'fe-sun': '☀️',
    'fe-cloud': '☁️',
    'fe-cloud-rain': '🌧️',
    'fe-cloud-lightning': '⛈️',
    'fe-cloud-snow': '❄️',
    'fe-wind': '🌬️',
    'fe-moon': '🌙',
    'fe-cloud-drizzle': '🌦️'
  };
  return iconMap[icon] || '🌤️';
}
