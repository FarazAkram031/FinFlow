import { useState } from 'react';
import {
  User,
  Lock,
  Sun,
  Moon,
  Trash2,
  CheckCircle2,
  Sparkles,
  Globe,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useFinance } from '../context/FinanceContext';

export default function Profile() {
  const { user, settings, updateProfile, changePassword, toggleTheme, updateSettings } = useAuth();
  const { clearAllData, loadSampleData, transactions, budgets, savingsGoals } = useFinance();

  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    role: user?.role || '',
  });
  const [profileMsg, setProfileMsg] = useState({ type: '', text: '' });

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [passwordMsg, setPasswordMsg] = useState({ type: '', text: '' });

  const [clearConfirm, setClearConfirm] = useState('');
  const [dataMsg, setDataMsg] = useState('');

  const handleProfileSave = async (e) => {
    e.preventDefault();
    if (!profileForm.name.trim() || !profileForm.email.trim()) {
      setProfileMsg({ type: 'error', text: 'Name and email are required.' });
      return;
    }
    const res = await updateProfile(profileForm);
    if (!res.success) {
      setProfileMsg({ type: 'error', text: res.error });
    } else {
      setProfileMsg({ type: 'success', text: 'Profile updated successfully.' });
    }
  };

  const handlePasswordSave = async (e) => {
    e.preventDefault();
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordMsg({ type: 'error', text: 'New passwords do not match.' });
      return;
    }
    const res = await changePassword({
      currentPassword: passwordForm.currentPassword,
      newPassword: passwordForm.newPassword,
    });
    if (!res.success) {
      setPasswordMsg({ type: 'error', text: res.error });
    } else {
      setPasswordMsg({ type: 'success', text: 'Password changed successfully.' });
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    }
  };

  const handleClearData = async () => {
    if (clearConfirm !== 'CLEAR') return;
    try {
      await clearAllData();
      setClearConfirm('');
      setDataMsg('All financial data for your account has been cleared from PostgreSQL.');
    } catch (err) {
      setDataMsg(err.message || 'Failed to clear data.');
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Profile Card */}
      <div className="card p-6">
        <div className="flex items-center gap-4 pb-5 mb-5 border-b border-slate-100 dark:border-slate-700/70">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#2563EB] to-[#8B5CF6] flex items-center justify-center text-white text-2xl font-bold shadow-lg shadow-blue-600/20">
            {user?.name?.charAt(0)?.toUpperCase() || 'U'}
          </div>
          <div>
            <h3 className="text-lg font-bold text-[#0F172A] dark:text-white">
              {user?.name}
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">{user?.email}</p>
            <p className="text-xs text-[#2563EB] dark:text-blue-400 font-medium mt-0.5">
              {user?.role || 'Personal Account'}
            </p>
          </div>
        </div>

        <form onSubmit={handleProfileSave} className="space-y-4">
          <div className="flex items-center gap-2 text-sm font-bold text-[#0F172A] dark:text-white">
            <User className="w-4 h-4 text-[#2563EB]" />
            <span>Edit Profile Information</span>
          </div>

          {profileMsg.text && (
            <div
              className={`p-3 rounded-xl text-sm flex items-center gap-2 ${
                profileMsg.type === 'success'
                  ? 'bg-emerald-50 dark:bg-emerald-500/10 text-[#16A34A] dark:text-emerald-400'
                  : 'bg-red-50 dark:bg-red-500/10 text-[#DC2626] dark:text-red-400'
              }`}
            >
              {profileMsg.type === 'success' && <CheckCircle2 className="w-4 h-4" />}
              <span>{profileMsg.text}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label-text">Full Name</label>
              <input
                type="text"
                className="input-field"
                value={profileForm.name}
                onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
              />
            </div>
            <div>
              <label className="label-text">Email Address</label>
              <input
                type="email"
                className="input-field"
                value={profileForm.email}
                onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
              />
            </div>
            <div>
              <label className="label-text">Phone Number</label>
              <input
                type="text"
                className="input-field"
                placeholder="+91 98765 43210"
                value={profileForm.phone}
                onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
              />
            </div>
            <div>
              <label className="label-text">Role / Title</label>
              <input
                type="text"
                className="input-field"
                placeholder="Engineering Student"
                value={profileForm.role}
                onChange={(e) => setProfileForm({ ...profileForm, role: e.target.value })}
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button type="submit" className="btn-primary">
              Save Profile
            </button>
          </div>
        </form>
      </div>

      {/* Appearance & Currency Settings */}
      <div className="card p-6 space-y-5">
        <div className="flex items-center gap-2 text-sm font-bold text-[#0F172A] dark:text-white">
          <Globe className="w-4 h-4 text-[#8B5CF6]" />
          <span>Preferences</span>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100 dark:border-slate-700/70">
          <div>
            <p className="text-sm font-semibold text-[#0F172A] dark:text-white">
              Theme Mode
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Switch between light and dark interface themes
            </p>
          </div>
          <button onClick={toggleTheme} className="btn-secondary">
            {settings.theme === 'dark' ? (
              <>
                <Sun className="w-4 h-4 text-amber-400" />
                Switch to Light Mode
              </>
            ) : (
              <>
                <Moon className="w-4 h-4" />
                Switch to Dark Mode
              </>
            )}
          </button>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-[#0F172A] dark:text-white">
              Display Currency
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Choose how amounts are formatted across the app
            </p>
          </div>
          <select
            className="input-field w-auto"
            value={settings.currency}
            onChange={(e) => updateSettings({ currency: e.target.value })}
          >
            <option value="INR">INR (₹) — Indian Rupee</option>
            <option value="USD">USD ($) — US Dollar</option>
            <option value="EUR">EUR (€) — Euro</option>
            <option value="GBP">GBP (£) — British Pound</option>
          </select>
        </div>
      </div>

      {/* Change Password Card */}
      <div className="card p-6">
        <form onSubmit={handlePasswordSave} className="space-y-4">
          <div className="flex items-center gap-2 text-sm font-bold text-[#0F172A] dark:text-white">
            <Lock className="w-4 h-4 text-[#2563EB]" />
            <span>Change Password</span>
          </div>

          {passwordMsg.text && (
            <div
              className={`p-3 rounded-xl text-sm flex items-center gap-2 ${
                passwordMsg.type === 'success'
                  ? 'bg-emerald-50 dark:bg-emerald-500/10 text-[#16A34A] dark:text-emerald-400'
                  : 'bg-red-50 dark:bg-red-500/10 text-[#DC2626] dark:text-red-400'
              }`}
            >
              {passwordMsg.type === 'success' && <CheckCircle2 className="w-4 h-4" />}
              <span>{passwordMsg.text}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="label-text">Current Password</label>
              <input
                type="password"
                className="input-field"
                value={passwordForm.currentPassword}
                onChange={(e) =>
                  setPasswordForm({ ...passwordForm, currentPassword: e.target.value })
                }
              />
            </div>
            <div>
              <label className="label-text">New Password</label>
              <input
                type="password"
                className="input-field"
                value={passwordForm.newPassword}
                onChange={(e) =>
                  setPasswordForm({ ...passwordForm, newPassword: e.target.value })
                }
              />
            </div>
            <div>
              <label className="label-text">Confirm Password</label>
              <input
                type="password"
                className="input-field"
                value={passwordForm.confirmPassword}
                onChange={(e) =>
                  setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })
                }
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button type="submit" className="btn-primary">
              Update Password
            </button>
          </div>
        </form>
      </div>

      {/* Data Management & Danger Zone */}
      <div className="card p-6 space-y-5 border-red-200/70 dark:border-red-500/30">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100 dark:border-slate-700/70">
          <div>
            <p className="text-sm font-bold text-[#0F172A] dark:text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#2563EB]" />
              Demo Data Helper
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Currently storing {transactions.length} transactions, {budgets.length} budgets, and {savingsGoals.length} goals.
            </p>
          </div>
          <button
            onClick={async () => {
              try {
                await loadSampleData();
                setDataMsg('Sample demonstration records added to PostgreSQL!');
              } catch (err) {
                setDataMsg(err.message || 'Failed to load sample data.');
              }
            }}
            className="btn-secondary shrink-0"
          >
            Load Sample Data
          </button>
        </div>

        {dataMsg && (
          <div className="p-3 rounded-xl bg-blue-50 dark:bg-blue-500/10 text-sm text-[#2563EB] dark:text-blue-400">
            {dataMsg}
          </div>
        )}

        <div className="space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-[#DC2626] dark:text-red-400">
            <Trash2 className="w-4 h-4" />
            <span>Clear Financial Data</span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            This permanently deletes all transactions, budgets, and savings goals associated with your account from LocalStorage. Your user login remains intact. Type <strong>CLEAR</strong> below to confirm.
          </p>

          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              className="input-field sm:max-w-xs"
              placeholder='Type "CLEAR" to confirm'
              value={clearConfirm}
              onChange={(e) => setClearConfirm(e.target.value)}
            />
            <button
              onClick={handleClearData}
              disabled={clearConfirm !== 'CLEAR'}
              className="btn-danger disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Trash2 className="w-4 h-4" />
              Clear My Financial Data
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
