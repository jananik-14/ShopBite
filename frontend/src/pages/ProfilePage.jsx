import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { RefreshCw, Save, User } from 'lucide-react';
import api from '../services/api';

function ProfilePage() {
  const [profile, setProfile] = useState(null);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [address, setAddress] = useState('');
  const [pincode, setPincode] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [saveMessage, setSaveMessage] = useState('');
  const [saveError, setSaveError] = useState('');

  const loadProfile = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/api/auth/me/');
      setProfile(res.data);
      setPhoneNumber(res.data.phone_number || '');
      setAddress(res.data.address || '');
      setPincode(res.data.pincode || '');
    } catch {
      setError('Unable to load your profile. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaveMessage('');
    setSaveError('');

    if (phoneNumber.trim() && phoneNumber.trim().length < 7) {
      setSaveError('Please enter a valid phone number.');
      return;
    }

    setSaving(true);
    try {
      const res = await api.patch('/api/auth/me/', {
        phone_number: phoneNumber.trim(),
        address: address.trim(),
        pincode: pincode.trim(),
      });
      setProfile(res.data);
      setSaveMessage('Profile updated successfully.');
    } catch (err) {
      setSaveError(
        err.response?.data?.detail ||
          'Unable to update profile. Please try again later.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="section">
      <div className="container auth-wrap">
        {loading && <div className="empty-state">Loading profile...</div>}

        {!loading && error && (
          <div className="empty-state">
            <p style={{ marginBottom: '1rem', color: '#dc2626' }}>{error}</p>
            <button type="button" className="btn btn-primary btn-sm" onClick={loadProfile}>
              <RefreshCw size={15} />
              <span>Retry</span>
            </button>
          </div>
        )}

        {!loading && !error && profile && (
          <div className="auth-card">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
              <div className="category-icon">
                <User size={22} />
              </div>
              <div>
                <h1 className="section-title" style={{ margin: 0 }}>
                  {profile.full_name || 'Customer Profile'}
                </h1>
                <p className="card-meta" style={{ marginBottom: 0, textTransform: 'capitalize' }}>
                  {profile.role} Account
                </p>
              </div>
            </div>

            <div className="summary-row">
              <span>Full Name</span>
              <strong>{profile.full_name || '—'}</strong>
            </div>
            <div className="summary-row" style={{ marginBottom: '1.25rem' }}>
              <span>Email</span>
              <strong>{profile.email}</strong>
            </div>

            {saveMessage && (
              <div className="notice-banner" role="status">
                {saveMessage}
              </div>
            )}
            {saveError && (
              <div
                className="notice-banner"
                role="alert"
                style={{
                  backgroundColor: '#fef2f2',
                  borderColor: '#fecaca',
                  color: '#dc2626',
                }}
              >
                {saveError}
              </div>
            )}

            <form onSubmit={handleSave} noValidate>
              <div className="form-group">
                <label htmlFor="profile-phone" className="form-label">
                  Phone Number
                </label>
                <input
                  id="profile-phone"
                  type="tel"
                  className="form-input"
                  placeholder="Enter your phone number"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label htmlFor="profile-address" className="form-label">
                  Default Delivery Address
                </label>
                <textarea
                  id="profile-address"
                  className="form-input"
                  rows={2}
                  placeholder="Enter your delivery address"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label htmlFor="profile-pincode" className="form-label">
                  Pincode
                </label>
                <input
                  id="profile-pincode"
                  type="text"
                  className="form-input"
                  placeholder="e.g. 560001"
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                />
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                style={{ width: '100%' }}
                disabled={saving}
              >
                <Save size={16} />
                <span>{saving ? 'Saving...' : 'Save Profile'}</span>
              </button>
            </form>

            <Link
              to="/orders"
              className="btn btn-outline"
              style={{ width: '100%', marginTop: '0.75rem' }}
            >
              View My Orders
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}

export default ProfilePage;
