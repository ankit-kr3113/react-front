import React, { useState, useEffect, useContext } from 'react';
import { AppContext } from '../../context/AppContext.jsx';

export default function UserSettings() {
  const { state } = useContext(AppContext);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal State
  const [modalType, setModalType] = useState(null); // 'create' or 'edit'
  const [selectedUser, setSelectedUser] = useState(null);
  
  // Form State
  const [formConfig, setFormConfig] = useState({
    firstname: '', lastname: '', email: '', password: '', 
    passwordRepeat: '', role: 'user', language: 'en'
  });
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await state.httpClient.get('/api/v1/user');
      setUsers(res);
    } catch (e) {
      console.error('Failed to fetch users', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [state.httpClient]);

  const openCreateModal = () => {
    setFormConfig({ firstname: '', lastname: '', email: '', password: '', passwordRepeat: '', role: 'user', language: 'en' });
    setFormError('');
    setModalType('create');
  };

  const openEditModal = (user) => {
    setSelectedUser(user);
    setFormConfig({ 
      firstname: user.firstname, lastname: user.lastname, 
      email: user.email, role: user.role, language: user.language || 'en',
      password: '', passwordRepeat: '' 
    });
    setFormError('');
    setModalType('edit');
  };

  const closeModal = () => {
    setModalType(null);
    setSelectedUser(null);
  };

  const handleFormChange = (e) => {
    setFormConfig({ ...formConfig, [e.target.name]: e.target.value });
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (formConfig.password !== formConfig.passwordRepeat) {
      return setFormError('Passwords do not match');
    }

    if (modalType === 'create' && formConfig.password.length < 8) {
      return setFormError('Password must be at least 8 characters');
    }

    setIsSubmitting(true);
    try {
      if (modalType === 'create') {
        const payload = {
          firstname: formConfig.firstname,
          lastname: formConfig.lastname,
          email: formConfig.email,
          password: formConfig.password,
          role: formConfig.role,
          language: formConfig.language
        };
        await state.httpClient.post('/api/v1/user', payload);
      } else if (modalType === 'edit') {
        const payload = {
          firstname: formConfig.firstname,
          lastname: formConfig.lastname,
          email: formConfig.email,
          role: formConfig.role,
          language: formConfig.language
        };
        // Only trigger password update if they typed something
        if (formConfig.password) {
            payload.password = formConfig.password;
        }
        await state.httpClient.patch(`/api/v1/user/${selectedUser.selector}`, payload);
      }
      closeModal();
      fetchUsers();
    } catch (err) {
      console.error('User save failed', err);
      setFormError('Failed to save user. Please check your inputs.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const deleteUser = async (selector) => {
    if (window.confirm('Are you certain you want to delete this user? This action cannot be undone.')) {
      try {
        await state.httpClient.delete(`/api/v1/user/${selector}`);
        fetchUsers();
      } catch (e) {
        console.error('Failed to delete user', e);
        alert('Could not delete the user.');
      }
    }
  };

  if (loading) return <div className="spinner-wrapper"><div className="spinner"></div></div>;

  return (
    <div className="animate-fade-in relative" style={{ minHeight: '400px' }}>
      <div className="d-flex justify-between align-center mb-4">
        <h3 className="m-0" style={{ fontWeight: 600 }}>User Management</h3>
        <button className="btn btn-primary rounded-pill px-4 shadow-primary" onClick={openCreateModal}>
          <span>➕</span> Create User
        </button>
      </div>

      {modalType && (
        <div style={{
          position: 'absolute', top: 0, left: 0, right: 0, zIndex: 100,
          background: 'rgba(255,255,255,0.05)', backdropFilter: 'blur(10px)',
          padding: '2rem', borderRadius: '1rem', border: '1px solid rgba(255,255,255,0.1)'
        }} className="shadow-lg">
          <div className="d-flex justify-between align-center mb-4">
            <h4 className="m-0">{modalType === 'create' ? 'Create New User' : 'Edit User Profile'}</h4>
            <button className="btn btn-link text-white" onClick={closeModal} style={{ fontSize: '1.5rem', textDecoration: 'none' }}>×</button>
          </div>
          
          {formError && <div className="alert alert-danger bg-danger-soft text-danger border-0">{formError}</div>}
          
          <form onSubmit={handleFormSubmit}>
            <div className="row g-3 mb-4">
              <div className="col-md-6">
                <label className="form-label small text-muted text-uppercase">First Name</label>
                <input required name="firstname" type="text" className="form-control glass-input" value={formConfig.firstname} onChange={handleFormChange} />
              </div>
              <div className="col-md-6">
                <label className="form-label small text-muted text-uppercase">Last Name</label>
                <input required name="lastname" type="text" className="form-control glass-input" value={formConfig.lastname} onChange={handleFormChange} />
              </div>
              <div className="col-md-6">
                <label className="form-label small text-muted text-uppercase">Email</label>
                <input required name="email" type="email" className="form-control glass-input" value={formConfig.email} onChange={handleFormChange} />
              </div>
              <div className="col-md-6">
                <label className="form-label small text-muted text-uppercase">Language</label>
                <select name="language" className="form-select glass-input w-100" value={formConfig.language} onChange={handleFormChange}>
                  <option value="en">English (US)</option>
                  <option value="fr">French (FR)</option>
                </select>
              </div>
              <div className="col-md-12">
                <label className="form-label small text-muted text-uppercase">Role</label>
                <select name="role" className="form-select glass-input w-100" value={formConfig.role} onChange={handleFormChange}>
                  <option value="user">User</option>
                  <option value="admin">Administrator</option>
                </select>
              </div>
              <div className="col-md-6">
                <label className="form-label small text-muted text-uppercase">
                   {modalType === 'edit' ? 'Reset Password (Leave blank to keep current)' : 'Password'}
                </label>
                <input name="password" type="password" className="form-control glass-input" value={formConfig.password} onChange={handleFormChange} required={modalType === 'create'} />
              </div>
              <div className="col-md-6">
                <label className="form-label small text-muted text-uppercase">Repeat Password</label>
                <input name="passwordRepeat" type="password" className="form-control glass-input" value={formConfig.passwordRepeat} onChange={handleFormChange} required={modalType === 'create' || formConfig.password.length > 0} />
              </div>
            </div>
            
            <div className="d-flex justify-end gap-3">
              <button type="button" className="btn btn-outline-secondary rounded-pill px-4" onClick={closeModal} disabled={isSubmitting}>Cancel</button>
              <button type="submit" className={`btn btn-primary rounded-pill px-5 ${isSubmitting ? 'loading' : ''}`} disabled={isSubmitting}>
                {modalType === 'create' ? 'Create Account' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Table fades when modal active */}
      <div className={`table-wrapper glass-table ${modalType ? 'opacity-25' : ''}`} style={{ transition: 'opacity 0.2s ease' }}>
        <table className="table">
          <thead>
            <tr>
              <th>User</th>
              <th>Selector</th>
              <th>Role</th>
              <th className="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map(user => (
              <tr key={user.selector}>
                <td>
                  <div className="d-flex align-center gap-3">
                    <div 
                      className="avatar rounded-circle bg-white-10 d-flex align-center justify-center p-0"
                      style={{ 
                        width: '40px', height: '40px', 
                        backgroundImage: user.profile_picture ? `url(${user.profile_picture})` : 'none',
                        backgroundSize: 'cover', backgroundPosition: 'center',
                        fontSize: '1.2rem', border: '1px solid rgba(255,255,255,0.1)'
                      }}
                    >
                      {!user.profile_picture && '👤'}
                    </div>
                    <div>
                      <div style={{ fontWeight: 500 }}>{user.firstname} {user.lastname}</div>
                      <div className="small text-muted opacity-60">{user.email}</div>
                    </div>
                  </div>
                </td>
                <td><code className="bg-white-05 px-2 py-1 rounded small">@{user.selector}</code></td>
                <td>
                  <span className={`badge px-3 py-1 rounded-pill ${user.role === 'admin' ? 'bg-warning-soft text-warning border-warning-20' : 'bg-primary-soft text-primary border-primary-20'}`}>
                    {user.role?.toUpperCase()}
                  </span>
                </td>
                <td className="text-right">
                  <div className="d-flex justify-end gap-2 text-right">
                    <button className="btn btn-sm btn-icon glass-card" title="Edit User" onClick={() => openEditModal(user)}>✏️</button>
                    {state.user.selector !== user.selector && (
                      <button className="btn btn-sm btn-icon glass-card text-danger" title="Delete User" onClick={() => deleteUser(user.selector)}>🗑️</button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-4 p-3 glass-card bg-primary-soft border-0 rounded-4">
        <p className="m-0 small text-primary d-flex align-center gap-2">
          <span>🛡️</span> Administrators have full access to all system settings, including integration management and user control.
        </p>
      </div>
    </div>
  );
}
