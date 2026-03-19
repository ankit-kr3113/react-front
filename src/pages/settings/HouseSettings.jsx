import React, { useState, useEffect, useContext } from 'react';
import { AppContext } from '../../context/AppContext.jsx';

export default function HouseSettings() {
  const { state } = useContext(AppContext);
  const [houses, setHouses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState({});
  const [newRoomNames, setNewRoomNames] = useState({});

  const fetchHouses = async () => {
    try {
      setLoading(true);
      const res = await state.httpClient.get('/api/v1/house');
      setHouses(res);
    } catch (e) {
      console.error('Failed to fetch houses', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHouses();
  }, [state.httpClient]);

  const handleHouseChange = (index, field, value) => {
    const updatedHouses = [...houses];
    updatedHouses[index] = { ...updatedHouses[index], [field]: value };
    setHouses(updatedHouses);
  };

  const saveHouse = async (index) => {
    const house = houses[index];
    setSaving(prev => ({ ...prev, [house.id]: true }));
    try {
      await state.httpClient.patch(`/api/v1/house/${house.selector}`, {
        name: house.name,
        alarm_code: house.alarm_code,
        alarm_delay_before_arming: house.alarm_delay_before_arming
      });
      // Optionally update rooms here if changed, but usually API handles rooms separately
      alert('House updated successfully!');
    } catch (e) {
      console.error('Failed to save house', e);
      alert('Failed to save house: ' + (e.response?.data?.message || e.message));
    } finally {
      setSaving(prev => ({ ...prev, [house.id]: false }));
    }
  };

  const addRoom = async (houseIndex) => {
    const house = houses[houseIndex];
    const roomName = newRoomNames[house.id];
    if (!roomName) return;

    try {
      const res = await state.httpClient.post(`/api/v1/house/${house.selector}/room`, { name: roomName });
      const updatedHouses = [...houses];
      updatedHouses[houseIndex].rooms = [...(updatedHouses[houseIndex].rooms || []), res];
      setHouses(updatedHouses);
      setNewRoomNames(prev => ({ ...prev, [house.id]: '' }));
    } catch (e) {
      console.error('Failed to add room', e);
    }
  };

  const deleteRoom = async (houseIndex, roomSelector) => {
    if (!window.confirm('Are you sure you want to delete this room?')) return;
    const house = houses[houseIndex];
    try {
      await state.httpClient.delete(`/api/v1/room/${roomSelector}`);
      const updatedHouses = [...houses];
      updatedHouses[houseIndex].rooms = updatedHouses[houseIndex].rooms.filter(r => r.selector !== roomSelector);
      setHouses(updatedHouses);
    } catch (e) {
      console.error('Failed to delete room', e);
    }
  };

  if (loading) return <div className="spinner-wrapper"><div className="spinner"></div></div>;

  return (
    <div className="animate-fade-in">
      <div className="d-flex justify-between align-center mb-4">
        <h3 className="m-0" style={{ fontWeight: 600 }}>Houses & Rooms</h3>
        <button className="btn btn-primary rounded-pill px-4">Add House</button>
      </div>

      <div className="row g-4">
        {houses.map((house, houseIndex) => (
          <div key={house.id} className="col-12">
            <div className="card glass-card border-0 shadow-lg overflow-hidden">
              <div className="card-header bg-white-05 p-4 border-bottom border-white-10 d-flex justify-between align-center">
                <div className="d-flex align-center gap-3">
                  <span style={{ fontSize: '1.5rem' }}>🏠</span>
                  <input 
                    type="text" 
                    className="form-control glass-input border-0 font-weight-bold p-0" 
                    style={{ background: 'transparent', fontSize: '1.2rem' }}
                    value={house.name} 
                    onChange={e => handleHouseChange(houseIndex, 'name', e.target.value)}
                  />
                </div>
                <div className="d-flex gap-2">
                  <button 
                    className={`btn btn-primary btn-sm rounded-pill px-3 ${saving[house.id] ? 'loading' : ''}`}
                    onClick={() => saveHouse(houseIndex)}
                    disabled={saving[house.id]}
                  >
                    Save
                  </button>
                  <button className="btn btn-icon btn-sm glass-card text-danger">🗑️</button>
                </div>
              </div>
              <div className="card-body p-4">
                <div className="row mb-5">
                  <div className="col-md-6 mb-3 mb-md-0">
                    <label className="text-uppercase small opacity-60 mb-2 d-block">Alarm Code (4-8 digits)</label>
                    <input 
                      type="password" 
                      className="form-control glass-input" 
                      placeholder="Leave empty for no change"
                      value={house.alarm_code || ''}
                      onChange={e => handleHouseChange(houseIndex, 'alarm_code', e.target.value)}
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="text-uppercase small opacity-60 mb-2 d-block">Delay before Arming (seconds)</label>
                    <input 
                      type="number" 
                      className="form-control glass-input" 
                      value={house.alarm_delay_before_arming || 0}
                      onChange={e => handleHouseChange(houseIndex, 'alarm_delay_before_arming', parseInt(e.target.value))}
                    />
                  </div>
                </div>

                <h5 className="mb-3 d-flex align-center gap-2">
                  <span>🚪</span> Rooms
                </h5>
                <div className="list-group glass-list border-0 mb-4">
                  {(house.rooms || []).map((room, roomIndex) => (
                    <div key={room.id} className="list-group-item d-flex justify-between align-center border-white-10 py-3 px-3">
                      <div style={{ fontWeight: 500 }}>{room.name}</div>
                      <div className="d-flex gap-2">
                        <button className="btn btn-icon btn-sm text-info hover-scale">✏️</button>
                        <button 
                          className="btn btn-icon btn-sm text-danger hover-scale"
                          onClick={() => deleteRoom(houseIndex, room.selector)}
                        >
                          🗑️
                        </button>
                      </div>
                    </div>
                  ))}
                  {(!house.rooms || house.rooms.length === 0) && (
                    <div className="text-center p-4 opacity-50 small">No rooms in this house yet.</div>
                  )}
                </div>

                <div className="input-group glass-input-group shadow-sm">
                  <input 
                    type="text" 
                    className="form-control" 
                    placeholder="New room name..." 
                    value={newRoomNames[house.id] || ''}
                    onChange={e => setNewRoomNames(prev => ({ ...prev, [house.id]: e.target.value }))}
                    onKeyPress={e => e.key === 'Enter' && addRoom(houseIndex)}
                  />
                  <button className="btn btn-primary px-4" onClick={() => addRoom(houseIndex)}>Add Room</button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {houses.length === 0 && (
        <div className="text-center p-5 glass-card mt-4 rounded-4">
          <div className="display-4 mb-3">🏚️</div>
          <h3>No Houses Found</h3>
          <p className="text-muted">Start by creating a house to organize your rooms and devices.</p>
          <button className="btn btn-primary rounded-pill px-5 py-3 shadow-lg">Create First House</button>
        </div>
      )}
    </div>
  );
}
