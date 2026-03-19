import React, { useContext } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AppContext } from '../context/AppContext.jsx';

function Sidebar() {
  const { state, dispatch } = useContext(AppContext);
  const location = useLocation();

  const handleLogout = async () => {
    try {
      if (state.user?.session_id) {
        await state.httpClient.post(`/api/v1/session/${state.user.session_id}/revoke`);
      }
    } catch(e) {
      console.error(e);
    } finally {
      dispatch({ type: 'LOGOUT' });
    }
  };

  const navItems = [
    { path: '/dashboard', label: 'Dashboard', icon: '🏠' },
    { path: '/dashboard/scene', label: 'Scenes', icon: '🎬' },
    { path: '/dashboard/maps', label: 'Maps', icon: '🗺️' },
    { path: '/dashboard/chat', label: 'Chat', icon: '💬' },
    { path: '/dashboard/calendar', label: 'Calendar', icon: '📅' },
    { path: '/dashboard/integration', label: 'Integrations', icon: '🔌' },
    { path: '/dashboard/profile', label: 'Profile', icon: '👤' },
    { path: '/dashboard/settings', label: 'Settings', icon: '⚙️' }
  ];

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        Gladys
      </div>
      <nav className="sidebar-nav">
        {navItems.map(item => (
          <Link 
            key={item.path} 
            to={item.path} 
            className={location.pathname === item.path || (item.path !== '/dashboard' && location.pathname.startsWith(item.path)) ? 'active' : ''}
          >
            <span className="nav-icon">{item.icon}</span>
            <span className="nav-label">{item.label}</span>
          </Link>
        ))}
      </nav>
      <div className="sidebar-footer">
        <button className="btn btn-danger btn-block" onClick={handleLogout}>
          Logout
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;
