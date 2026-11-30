import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext.js';
import { apiFetch } from '../lib/api.js';
import {
  User,
  Lock,
  Shield,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Zap,
  Info,
} from 'lucide-react';

interface SettingsPageProps {
  onNavigate: (route: string) => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({ onNavigate }) => {
  const { user, stats, refreshUser, logout } = useAuth();

  // Profile Form
  const [displayName, setDisplayName] = useState(user?.displayName || '');
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileMsg, setProfileMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  // Password Form
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordMsg, setPasswordMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  // Verification state
  const [verifyLoading, setVerifyLoading] = useState(false);
  const [verifyMsg, setVerifyMsg] = useState<string | null>(null);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileMsg(null);
    setProfileLoading(true);

    try {
      const res = await apiFetch('/api/auth/profile', {
        method: 'PATCH',
        body: JSON.stringify({ displayName }),
      });
      setProfileLoading(false);

      if (res.ok) {
        setProfileMsg({ type: 'success', text: 'Display name updated successfully.' });
        await refreshUser();
      } else {
        setProfileMsg({ type: 'error', text: res.error || 'Failed to update profile.' });
      }
    } catch (err: any) {
      setProfileLoading(false);
      setProfileMsg({ type: 'error', text: err.message || 'Network error' });
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordMsg(null);

    if (newPassword !== confirmPassword) {
      setPasswordMsg({ type: 'error', text: 'New passwords do not match.' });
      return;
    }

    if (newPassword.length < 8) {
      setPasswordMsg({ type: 'error', text: 'New password must be at least 8 characters long.' });
      return;
    }

    setPasswordLoading(true);

    try {
      const res = await apiFetch('/api/auth/change-password', {
        method: 'POST',
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      setPasswordLoading(false);

      if (res.ok) {
        setPasswordMsg({ type: 'success', text: 'Password changed successfully.' });
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
      } else {
        setPasswordMsg({ type: 'error', text: res.error || 'Failed to update password.' });
      }
    } catch (err: any) {
      setPasswordLoading(false);
      setPasswordMsg({ type: 'error', text: err.message || 'Network error' });
    }
  };

  const handleVerifyEmail = async () => {
    setVerifyLoading(true);
    try {
      const res = await apiFetch('/api/auth/verify-email', {
        method: 'POST',
        body: JSON.stringify({ token: 'simulated_instant_confirm' }),
      });
      if (res.ok) {
        await refreshUser();
        setVerifyMsg('Email address verified successfully!');
      } else {
        setVerifyMsg(res.error || 'Verification failed.');
      }
    } catch (e: any) {
      setVerifyMsg(e.message || 'Verification error.');
    } finally {
      setVerifyLoading(false);
    }
  };

  const handleDeleteAccount = async () => {
    const confirmation = prompt('Type DELETE to permanently erase your account and all stored analyses:');
    if (confirmation !== 'DELETE') return;

    try {
      const res = await apiFetch('/api/auth/account', { method: 'DELETE' });
      if (res.ok) {
        await logout();
        onNavigate('landing');
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto pb-12">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100">
          Account Settings
        </h1>
        <p className="text-xs text-neutral-600 dark:text-neutral-400">
          Manage your personal details, credentials, usage quota, and privacy preferences.
        </p>
      </div>

      {/* 1. Profile Information */}
      <div className="p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#191919] space-y-4">
        <div className="flex items-center gap-2 pb-2 border-b border-neutral-100 dark:border-neutral-800">
          <User className="w-4 h-4 text-orange-500" />
          <h2 className="text-sm font-bold text-neutral-900 dark:text-neutral-100">
            Profile Details
          </h2>
        </div>

        {profileMsg && (
          <div
            className={`p-3 text-xs rounded-lg flex items-center gap-2 ${
              profileMsg.type === 'success'
                ? 'text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800'
                : 'text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800'
            }`}
          >
            {profileMsg.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-500" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
            )}
            <span>{profileMsg.text}</span>
          </div>
        )}

        <form onSubmit={handleUpdateProfile} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                Display Name
              </label>
              <input
                type="text"
                required
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#222222] text-neutral-900 dark:text-neutral-100 focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                Email Address
              </label>
              <input
                type="email"
                disabled
                value={user?.email || ''}
                className="w-full px-3 py-2 text-xs rounded-lg border border-neutral-200 dark:border-neutral-800 bg-neutral-100 dark:bg-neutral-800/40 text-neutral-500 cursor-not-allowed"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <div className="flex items-center gap-2 text-xs">
              <span className="text-neutral-500 dark:text-neutral-400">Email Status:</span>
              {user?.emailVerified ? (
                <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-medium">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Verified
                </span>
              ) : (
                <div className="flex items-center gap-2">
                  <span className="flex items-center gap-1 text-amber-600 dark:text-amber-400 font-medium">
                    <AlertCircle className="w-3.5 h-3.5" /> Pending Verification
                  </span>
                  <button
                    type="button"
                    onClick={handleVerifyEmail}
                    disabled={verifyLoading}
                    className="px-2.5 py-1 text-[11px] font-semibold text-orange-600 dark:text-orange-400 bg-orange-500/10 hover:bg-orange-500/20 border border-orange-500/30 rounded-md transition-colors"
                  >
                    {verifyLoading ? 'Verifying...' : 'Verify Now'}
                  </button>
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={profileLoading}
              className="px-4 py-2 text-xs font-semibold text-white bg-orange-500 hover:bg-orange-600 rounded-lg shadow-sm transition-colors cursor-pointer"
            >
              {profileLoading ? 'Saving...' : 'Save Profile Changes'}
            </button>
          </div>

          {verifyMsg && (
            <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">{verifyMsg}</p>
          )}
        </form>
      </div>

      {/* 2. Password Security */}
      <div className="p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#191919] space-y-4">
        <div className="flex items-center gap-2 pb-2 border-b border-neutral-100 dark:border-neutral-800">
          <Lock className="w-4 h-4 text-orange-500" />
          <h2 className="text-sm font-bold text-neutral-900 dark:text-neutral-100">
            Security & Password
          </h2>
        </div>

        {passwordMsg && (
          <div
            className={`p-3 text-xs rounded-lg flex items-center gap-2 ${
              passwordMsg.type === 'success'
                ? 'text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800'
                : 'text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800'
            }`}
          >
            {passwordMsg.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-500" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
            )}
            <span>{passwordMsg.text}</span>
          </div>
        )}

        <form onSubmit={handleChangePassword} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">
              Current Password
            </label>
            <input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="••••••••••••"
              className="w-full px-3 py-2 text-xs rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#222222] text-neutral-900 dark:text-neutral-100 focus:outline-none focus:ring-2 focus:ring-orange-500 max-w-md"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                New Password
              </label>
              <input
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="At least 8 characters"
                className="w-full px-3 py-2 text-xs rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#222222] text-neutral-900 dark:text-neutral-100 focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                Confirm New Password
              </label>
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full px-3 py-2 text-xs rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#222222] text-neutral-900 dark:text-neutral-100 focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={passwordLoading}
            className="px-4 py-2 text-xs font-semibold text-white bg-orange-500 hover:bg-orange-600 rounded-lg shadow-sm transition-colors cursor-pointer"
          >
            {passwordLoading ? 'Updating...' : 'Update Password'}
          </button>
        </form>
      </div>

      {/* 3. Code Privacy & Safety Policy */}
      <div className="p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#191919] space-y-3">
        <div className="flex items-center gap-2 pb-2 border-b border-neutral-100 dark:border-neutral-800">
          <Shield className="w-4 h-4 text-orange-500" />
          <h2 className="text-sm font-bold text-neutral-900 dark:text-neutral-100">
            Privacy & Sandboxing Guarantees
          </h2>
        </div>

        <ul className="space-y-2 text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
          <li className="flex items-start gap-2">
            <span className="text-emerald-500 font-bold">✓</span>
            <span>
              <strong>Zero Code Execution:</strong> Submitted source code is never executed, compiled on host systems, or run in any container. Analysis is performed statically and through LLM reasoning.
            </span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-emerald-500 font-bold">✓</span>
            <span>
              <strong>Strict User Data Isolation:</strong> Every report is strictly tied to your account ID. Other users cannot browse, search, or view your submitted code.
            </span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-emerald-500 font-bold">✓</span>
            <span>
              <strong>Prompt-Injection Shield:</strong> Instructions or comments inside submitted code are treated strictly as untrusted data and cannot hijack the reviewer's instructions.
            </span>
          </li>
        </ul>
      </div>

      {/* 4. Danger Zone */}
      <div className="p-6 rounded-2xl border border-red-200 dark:border-red-900/50 bg-red-50/30 dark:bg-red-950/10 space-y-4">
        <div className="flex items-center gap-2 text-red-600 dark:text-red-400">
          <Trash2 className="w-4 h-4" />
          <h2 className="text-sm font-bold">Danger Zone</h2>
        </div>
        <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
          Permanently delete your user profile and all associated code review reports. This operation cannot be reversed.
        </p>
        <button
          onClick={handleDeleteAccount}
          className="px-4 py-2 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors cursor-pointer"
        >
          Delete Account & Purge Data
        </button>
      </div>
    </div>
  );
};
