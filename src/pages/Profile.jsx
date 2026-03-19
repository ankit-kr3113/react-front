import React, { useState, useContext, useEffect, useCallback, useMemo } from 'react';
import dayjs from 'dayjs';
import { AppContext } from '../context/AppContext.jsx';

const YEARS = Array.from({ length: 120 }, (_, i) => new Date().getFullYear() - i);
const MONTHS = Array.from({ length: 12 }, (_, i) => i + 1);

export default function Profile() {
  const { state, dispatch } = useContext(AppContext);
  const { httpClient, session } = state;

  const [profile, setProfile] = useState({
    firstname: '',
    lastname: '',
    email: '',
    selector: '',
    language: 'en',
    role: 'user',
    temperature_unit_preference: 'celsius',
    distance_unit_preference: 'metric',
    birthdateDay: '',
    birthdateMonth: '',
    birthdateYear: ''
  });

  const [password, setPassword] = useState('');
  const [passwordRepeat, setPasswordRepeat] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState(null);
  const [errors, setErrors] = useState({});
  const [profilePicture, setProfilePicture] = useState(null);
  const [previewPicture, setPreviewPicture] = useState(null);

  const daysInMonth = useMemo(() => {
    if (!profile.birthdateMonth || !profile.birthdateYear) return 31;
    return dayjs(`${profile.birthdateYear}-${profile.birthdateMonth}-01`).daysInMonth();
  }, [profile.birthdateMonth, profile.birthdateYear]);

  const DAYS = useMemo(() => Array.from({ length: daysInMonth }, (_, i) => i + 1), [daysInMonth]);

  const loadProfile = useCallback(async () => {
    try {
      setLoading(true);
      const res = await httpClient.get('/api/v1/me');
      
      let birthdateDay = '';
      let birthdateMonth = '';
      let birthdateYear = '';
      
      if (res.birthdate) {
        const d = dayjs(res.birthdate);
        birthdateDay = d.date();
        birthdateMonth = d.month() + 1;
        birthdateYear = d.year();
      }

      setProfile({
        ...res,
        birthdateDay,
        birthdateMonth,
        birthdateYear
      });
      setProfilePicture(res.profile_picture);
    } catch (e) {
      setStatus({ type: 'danger', message: 'Failed to load profile' });
    } finally {
      setLoading(false);
    }
  }, [httpClient]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setProfile(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: false }));
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewPicture(reader.result);
        setProfilePicture(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!profile.firstname) newErrors.firstname = true;
    if (!profile.lastname) newErrors.lastname = true;
    if (!profile.email || !/^\S+@\S+\.\S+$/.test(profile.email)) newErrors.email = true;
    
    if (password) {
      if (password.length < 8) newErrors.password = true;
      if (password !== passwordRepeat) newErrors.passwordRepeat = true;
    }

    if (!profile.birthdateYear || !profile.birthdateMonth || !profile.birthdateDay) {
      newErrors.birthdate = true;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async (e) => {
    e.preventDefault();
    
    if (!validate()) {
      setStatus({ type: 'danger', message: 'Please correct the errors in the form.' });
      return;
    }

    setSaving(true);
    setStatus(null);

    try {
      const updateData = {
        firstname: profile.firstname,
        lastname: profile.lastname,
        email: profile.email,
        language: profile.language,
        temperature_unit_preference: profile.temperature_unit_preference,
        distance_unit_preference: profile.distance_unit_preference,
      };

      if (profile.birthdateYear && profile.birthdateMonth && profile.birthdateDay) {
        updateData.birthdate = dayjs(`${profile.birthdateYear}-${profile.birthdateMonth}-${profile.birthdateDay}`).format('YYYY-MM-DD');
      }

      if (password) {
        updateData.password = password;
      }

      if (profilePicture && profilePicture.startsWith('data:image')) {
        updateData.picture = profilePicture;
      }

      const res = await httpClient.patch('/api/v1/me', updateData);
      
      // Update local storage and context
      if (res.profile_picture) {
        session.saveProfilePicture(res.profile_picture);
      }
      
      session.saveUser(res);
      dispatch({ type: 'SET_USER', payload: res });
      
      setStatus({ type: 'success', message: 'Profile updated successfully!' });
      setPassword('');
      setPasswordRepeat('');
      setPreviewPicture(null);
      setProfilePicture(res.profile_picture);
    } catch (e) {
      setStatus({ type: 'danger', message: e.response?.data?.message || 'Failed to update profile' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="spinner-wrapper"><div className="spinner"></div></div>;

  return (
    <div className="animate-fade-in">
      <header className="page-header mb-4">
        <h1 className="m-0" style={{ fontSize: '1.8rem', fontWeight: 700 }}>My Profile</h1>
      </header>

      <div className="page-body">
        <div className="row">
          {/* Sidebar / User Card */}
          <div className="col-lg-4 mb-4">
            <div className="card glass-card text-center overflow-hidden h-100 border-0 p-0 shadow-lg">
              <div 
                className="bg-primary" 
                style={{ height: '100px', opacity: 0.1, position: 'absolute', top: 0, left: 0, width: '100%', zIndex: 0 }}
              />
              <div className="card-body pt-5" style={{ position: 'relative', zIndex: 1 }}>
                <div className="position-relative d-inline-block mb-4">
                  <div 
                    className="avatar avatar-xxl rounded-circle shadow-lg border border-white-20"
                    style={{ 
                      width: '120px', 
                      height: '120px', 
                      backgroundImage: `url(${previewPicture || profilePicture || '/assets/images/undraw_profile_pic.svg'})`,
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                      backgroundRepeat: 'no-repeat',
                      backgroundColor: 'rgba(255,255,255,0.05)'
                    }}
                  />
                  <label 
                    className="btn btn-sm btn-icon glass-card position-absolute m-0" 
                    style={{ bottom: 0, right: 0, padding: 0 }}
                    title="Change Profile Picture"
                  >
                    📸
                    <input type="file" className="d-none" onChange={handleFileChange} accept="image/*" />
                  </label>
                </div>
                <h3 className="m-0" style={{ fontWeight: 700 }}>{profile.firstname} {profile.lastname}</h3>
                <p className="text-muted mb-4 opacity-70">@{profile.selector}</p>
                <div className="badge bg-primary-soft text-primary px-3 py-2 rounded-pill font-weight-bold">
                  {profile.role?.toUpperCase() || 'USER'}
                </div>
              </div>
              <div className="card-footer border-top border-white-10 bg-white-05 p-4 text-left">
                <div className="d-flex align-center gap-3 mb-3">
                  <span style={{ fontSize: '1.2rem' }}>📧</span>
                  <div className="small overflow-hidden text-ellipsis">{profile.email}</div>
                </div>
                <div className="d-flex align-center gap-3">
                  <span style={{ fontSize: '1.2rem' }}>🌐</span>
                  <div className="small">
                    {profile.language === 'en' ? 'English' : profile.language === 'fr' ? 'Français' : profile.language === 'de' ? 'Deutsch' : profile.language}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Form Area */}
          <div className="col-lg-8">
            <form onSubmit={handleSave}>
              {status && (
                <div className={`alert alert-${status.type} glass-alert mb-4 border-0 animate-slide-in`}>
                  {status.message}
                </div>
              )}

              {/* Personal Information */}
              <div className="card glass-card mb-4 border-white-10 shadow-lg">
                <div className="card-header p-4 border-bottom border-white-10">
                  <h3 className="card-title m-0">Personal Information</h3>
                </div>
                <div className="card-body p-4">
                  <div className="row">
                    <div className="col-md-6 mb-4">
                      <div className="form-group mb-0">
                        <label className="text-uppercase small tracking-wider opacity-60 mb-2">First Name</label>
                        <input 
                          type="text" 
                          name="firstname"
                          className={`form-control glass-input ${errors.firstname ? 'is-invalid' : ''}`} 
                          value={profile.firstname || ''} 
                          onChange={handleChange}
                          required
                          placeholder="John"
                        />
                      </div>
                    </div>
                    <div className="col-md-6 mb-4">
                      <div className="form-group mb-0">
                        <label className="text-uppercase small tracking-wider opacity-60 mb-2">Last Name</label>
                        <input 
                          type="text" 
                          name="lastname"
                          className={`form-control glass-input ${errors.lastname ? 'is-invalid' : ''}`} 
                          value={profile.lastname || ''} 
                          onChange={handleChange}
                          required
                          placeholder="Doe"
                        />
                      </div>
                    </div>
                    
                    <div className="col-md-6 mb-4">
                      <div className="form-group mb-0">
                        <label className="text-uppercase small tracking-wider opacity-60 mb-2">Selector</label>
                        <input 
                          type="text" 
                          className="form-control glass-input" 
                          value={profile.selector || ''} 
                          disabled
                        />
                        <small className="form-text text-muted mt-2 d-block">
                          The selector is the unique identifier of your user. It can be used in the API.
                        </small>
                      </div>
                    </div>

                    <div className="col-md-6 mb-4">
                      <div className="form-group mb-0">
                        <label className="text-uppercase small tracking-wider opacity-60 mb-2">Email Address</label>
                        <input 
                          type="email" 
                          name="email"
                          className={`form-control glass-input ${errors.email ? 'is-invalid' : ''}`} 
                          value={profile.email || ''} 
                          onChange={handleChange}
                          required
                          placeholder="john@example.com"
                        />
                        <small className="form-text text-muted mt-2 d-block">
                          Your email is just an identifier for login, it's only saved locally.
                        </small>
                      </div>
                    </div>
                    
                    <div className="col-md-12">
                      <div className="form-group mb-0">
                        <label className="text-uppercase small tracking-wider opacity-60 mb-2">Birthdate</label>
                        <div className="row gap-0">
                          <div className="col-4">
                            <select 
                              name="birthdateDay" 
                              className={`form-control glass-input ${errors.birthdate ? 'is-invalid' : ''}`} 
                              value={profile.birthdateDay} 
                              onChange={handleChange}
                            >
                              <option value="">Day</option>
                              {DAYS.map(day => <option key={day} value={day}>{day}</option>)}
                            </select>
                          </div>
                          <div className="col-5">
                            <select 
                              name="birthdateMonth" 
                              className={`form-control glass-input ${errors.birthdate ? 'is-invalid' : ''}`} 
                              value={profile.birthdateMonth} 
                              onChange={handleChange}
                            >
                              <option value="">Month</option>
                              {MONTHS.map(month => (
                                <option key={month} value={month}>
                                  {dayjs().locale(profile.language).month(month - 1).format('MMMM')}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div className="col-3">
                            <select 
                              name="birthdateYear" 
                              className={`form-control glass-input ${errors.birthdate ? 'is-invalid' : ''}`} 
                              value={profile.birthdateYear} 
                              onChange={handleChange}
                            >
                              <option value="">Year</option>
                              {YEARS.map(year => <option key={year} value={year}>{year}</option>)}
                            </select>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Preferences */}
              <div className="card glass-card mb-4 border-white-10 shadow-lg">
                <div className="card-header p-4 border-bottom border-white-10">
                  <h3 className="card-title m-0">Preferences</h3>
                </div>
                <div className="card-body p-4">
                  <div className="row">
                    <div className="col-md-12 mb-4">
                      <div className="form-group mb-0">
                        <label className="text-uppercase small tracking-wider opacity-60 mb-2">Language</label>
                        <select 
                          name="language" 
                          className="form-control glass-input" 
                          value={profile.language} 
                          onChange={handleChange}
                        >
                          <option value="en">English</option>
                          <option value="fr">Français</option>
                          <option value="de">Deutsch</option>
                        </select>
                      </div>
                    </div>
                    <div className="col-md-6 mb-4 mb-md-0">
                      <div className="form-group mb-0">
                        <label className="text-uppercase small tracking-wider opacity-60 mb-2">Temperature Unit</label>
                        <select 
                          name="temperature_unit_preference" 
                          className="form-control glass-input" 
                          value={profile.temperature_unit_preference} 
                          onChange={handleChange}
                        >
                          <option value="celsius">Celsius (°C)</option>
                          <option value="fahrenheit">Fahrenheit (°F)</option>
                        </select>
                      </div>
                    </div>
                    <div className="col-md-6">
                      <div className="form-group mb-0">
                        <label className="text-uppercase small tracking-wider opacity-60 mb-2">Distance Unit</label>
                        <select 
                          name="distance_unit_preference" 
                          className="form-control glass-input" 
                          value={profile.distance_unit_preference} 
                          onChange={handleChange}
                        >
                          <option value="metric">Metric (Meters/KM)</option>
                          <option value="us">US (Inches/Miles)</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Security */}
              <div className="card glass-card mb-4 border-white-10 shadow-lg">
                <div className="card-header p-4 border-bottom border-white-10">
                  <h3 className="card-title m-0">Security</h3>
                </div>
                <div className="card-body p-4">
                  <div className="row">
                    <div className="col-md-6 mb-4 mb-md-0">
                      <div className="form-group mb-0">
                        <label className="text-uppercase small tracking-wider opacity-60 mb-2">New Password (min 8 characters)</label>
                        <input 
                          type="password" 
                          className={`form-control glass-input font-monospace ${errors.password ? 'is-invalid' : ''}`} 
                          value={password} 
                          onChange={e => {
                            setPassword(e.target.value);
                            setErrors(prev => ({ ...prev, password: false }));
                          }}
                          placeholder="Optional"
                        />
                      </div>
                    </div>
                    <div className="col-md-6">
                      <div className="form-group mb-0">
                        <label className="text-uppercase small tracking-wider opacity-60 mb-2">Repeat Password</label>
                        <input 
                          type="password" 
                          className={`form-control glass-input font-monospace ${errors.passwordRepeat ? 'is-invalid' : ''}`} 
                          value={passwordRepeat} 
                          onChange={e => {
                            setPasswordRepeat(e.target.value);
                            setErrors(prev => ({ ...prev, passwordRepeat: false }));
                          }}
                          placeholder="Optional"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Submit */}
              <div className="d-flex justify-end gap-3 pb-5">
                <button 
                  type="submit" 
                  className={`btn btn-primary px-5 py-3 rounded-pill shadow-lg transition-all ${saving ? 'loading' : ''}`}
                  disabled={saving}
                  style={{ minWidth: '200px' }}
                >
                  {saving ? 'Processing...' : 'Save All Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      <style jsx>{`
        .glass-alert {
          background: rgba(255, 255, 255, 0.1);
          backdrop-filter: blur(10px);
        }
        .bg-primary-soft { background: var(--primary-soft); }
        .text-ellipsis { text-overflow: ellipsis; }
        .bg-white-05 { background: rgba(255, 255, 255, 0.05); }
        .white-20 { border-color: rgba(255, 255, 255, 0.2) !important; }
        .white-10 { border-color: rgba(255, 255, 255, 0.1) !important; }
      `}</style>
    </div>
  );
}
