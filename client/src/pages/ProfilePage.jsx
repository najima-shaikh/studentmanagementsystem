import { useState } from 'react';
import { KeyRound, Save, ShieldCheck, UserCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { authService, getErrorMessage } from '../services/portalService';

export default function ProfilePage() {
  const { admin, updateAdminState } = useAuth();

  const [profileForm, setProfileForm] = useState({
    name: admin?.name || '',
    email: admin?.email || '',
    department: admin?.department || 'Examination Cell',
    phone: admin?.phone || '',
  });
  const [savingProfile, setSavingProfile] = useState(false);

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [savingPassword, setSavingPassword] = useState(false);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    if (!profileForm.name.trim() || !profileForm.email.trim()) {
      toast.error('Name and email are required');
      return;
    }
    setSavingProfile(true);
    try {
      const res = await authService.updateProfile(profileForm);
      if (res.data?.admin) {
        updateAdminState(res.data.admin);
      }
      toast.success('Profile updated successfully!');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to update profile'));
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (!passwordForm.currentPassword || !passwordForm.newPassword) {
      toast.error('Please fill in both current and new passwords');
      return;
    }
    if (passwordForm.newPassword.length < 6) {
      toast.error('New password must be at least 6 characters long');
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.error('New password and confirmation do not match');
      return;
    }

    setSavingPassword(true);
    try {
      await authService.changePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      toast.success('Password changed successfully!');
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to change password'));
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Administrator Profile</h2>
          <p>Update your account details and secure access credentials</p>
        </div>
        <span className="badge badge-blue">
          <ShieldCheck size={14} />
          {admin?.role || 'Super Admin'}
        </span>
      </div>

      <div className="grid-2" style={{ alignItems: 'start' }}>
        <div className="card">
          <div className="card-header">
            <h3>
              <UserCheck size={18} color="#2563eb" />
              Account Information
            </h3>
          </div>
          <div className="card-body">
            <form onSubmit={handleProfileSave}>
              <div className="form-grid">
                <div className="form-group full">
                  <label className="form-label" htmlFor="admin-name">
                    Full Name <span className="required">*</span>
                  </label>
                  <input
                    id="admin-name"
                    type="text"
                    className="form-control"
                    value={profileForm.name}
                    onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                  />
                </div>

                <div className="form-group full">
                  <label className="form-label" htmlFor="admin-email">
                    Email Address <span className="required">*</span>
                  </label>
                  <input
                    id="admin-email"
                    type="email"
                    className="form-control"
                    value={profileForm.email}
                    onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="admin-dept">
                    Department
                  </label>
                  <input
                    id="admin-dept"
                    type="text"
                    className="form-control"
                    value={profileForm.department}
                    onChange={(e) => setProfileForm({ ...profileForm, department: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="admin-phone">
                    Contact Number
                  </label>
                  <input
                    id="admin-phone"
                    type="tel"
                    className="form-control"
                    value={profileForm.phone}
                    onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-actions">
                <button type="submit" className="btn btn-primary" disabled={savingProfile}>
                  <Save size={16} />
                  {savingProfile ? 'Saving...' : 'Update Profile'}
                </button>
              </div>
            </form>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3>
              <KeyRound size={18} color="#2563eb" />
              Change Password
            </h3>
          </div>
          <div className="card-body">
            <form onSubmit={handlePasswordChange}>
              <div className="form-group" style={{ marginBottom: 16 }}>
                <label className="form-label" htmlFor="cur-pass">
                  Current Password <span className="required">*</span>
                </label>
                <input
                  id="cur-pass"
                  type="password"
                  className="form-control"
                  value={passwordForm.currentPassword}
                  onChange={(e) =>
                    setPasswordForm({ ...passwordForm, currentPassword: e.target.value })
                  }
                />
              </div>

              <div className="form-group" style={{ marginBottom: 16 }}>
                <label className="form-label" htmlFor="new-pass">
                  New Password <span className="required">*</span>
                </label>
                <input
                  id="new-pass"
                  type="password"
                  className="form-control"
                  placeholder="Minimum 6 characters"
                  value={passwordForm.newPassword}
                  onChange={(e) =>
                    setPasswordForm({ ...passwordForm, newPassword: e.target.value })
                  }
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="confirm-pass">
                  Confirm New Password <span className="required">*</span>
                </label>
                <input
                  id="confirm-pass"
                  type="password"
                  className="form-control"
                  value={passwordForm.confirmPassword}
                  onChange={(e) =>
                    setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })
                  }
                />
              </div>

              <div className="form-actions">
                <button type="submit" className="btn btn-secondary" disabled={savingPassword}>
                  <KeyRound size={16} />
                  {savingPassword ? 'Updating...' : 'Update Password'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
