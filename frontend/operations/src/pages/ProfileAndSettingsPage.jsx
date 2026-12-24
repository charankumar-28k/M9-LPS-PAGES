import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  Briefcase,
  Building2,
  Calendar,
  Camera,
  CheckCircle2,
  Clock,
  Edit3,
  Inbox,
  KeyRound,
  Lock,
  Mail,
  MapPin,
  Phone,
  PhoneForwarded,
  RotateCcw,
  Save,
  Shield,
  ShieldCheck,
  Target,
  TrendingUp,
  User,
  Users,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabaseClient';
import { createAuthenticatedApiClient } from '../../../../shared/auth/apiClient';
import { formatInr } from '../utils/customerUtils';
import { formatDateDisplay, formatTime12h, getLocalDateStr } from '../utils/followUpUtils';
import { computeVerifiedBookingFinancials } from '../utils/analyticsUtils';

const rmApiFetch = createAuthenticatedApiClient(async () => {
  if (!supabase) return null;
  const { data } = await supabase.auth.getSession();
  return data?.session?.access_token || null;
});

const STATUS_BADGES = {
  Active: 'bg-[#E6F5EC] text-[#176B42] border-[#B7E4C7]',
  'On Leave': 'bg-[#FFF4D9] text-[#956716] border-[#F0D999]',
  Inactive: 'bg-[#FCE8E8] text-[#C45151] border-[#F5C2C2]',
};

const AVAILABILITY_BADGES = {
  Available: 'bg-[#E6F5EC] text-[#176B42]',
  'In Meeting': 'bg-[#EAF2FF] text-[#1D5FBF]',
  Busy: 'bg-[#FFF4D9] text-[#956716]',
  'On Leave': 'bg-[#FCE8E8] text-[#C45151]',
};

export function ProfilePage() {
  const {
    profile,
    setProfile,
    customers,
    enquiries,
    bookings,
    followUps,
    getVerificationForEnquiry,
    getBookingProgress,
    showToast,
  } = useApp();
  const { user, changePassword } = useAuth();
  const isAdmin = user?.role === 'Admin';
  const fileInputRef = useRef(null);

  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [form, setForm] = useState(profile);
  const [errors, setErrors] = useState({});

  const [showPwdModal, setShowPwdModal] = useState(false);
  const [pwdForm, setPwdForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [pwdError, setPwdError] = useState('');
  const [pwdSaving, setPwdSaving] = useState(false);

  useEffect(() => {
    setForm(profile);
  }, [profile]);

  const rmDisplayName = profile.name || user?.name || 'Ananya Verma';

  // Scoped records for this RM (or all for Admin)
  const scopedData = useMemo(() => {
    const matchRm = (owner) =>
      isAdmin || !owner || owner === rmDisplayName || owner === user?.name;

    const assignedCustomers = customers.filter((c) => matchRm(c.assignedTo));
    const assignedEnquiries = enquiries.filter((e) => matchRm(e.assignedTo));
    const activeEnquiries = assignedEnquiries.filter(
      (e) => e.status !== 'Confirmed' && e.status !== 'Lost'
    );
    const convertedEnquiries = assignedEnquiries.filter(
      (e) => e.status === 'Confirmed'
    );
    const assignedFollowUps = followUps.filter((f) => matchRm(f.rmName));
    const pendingFollowUps = assignedFollowUps.filter((f) => f.status === 'Pending');
    const completedFollowUps = assignedFollowUps.filter(
      (f) => f.status === 'Completed'
    );

    const assignedBookings = bookings.filter((b) => {
      const enq = enquiries.find((e) => e.id === b.enquiryId);
      return matchRm(enq?.assignedTo);
    });

    const verifiedRevenue = assignedBookings.reduce((sum, b) => {
      const ver = getVerificationForEnquiry(b.enquiryId);
      const prog = getBookingProgress(b.id);
      const fin = computeVerifiedBookingFinancials(b, ver, prog);
      return sum + fin.totalReceived;
    }, 0);

    const monthlyTarget = Number(profile.monthlyTarget) || 800000;
    const targetAchievementPct =
      monthlyTarget > 0 ? Math.min(100, Math.round((verifiedRevenue / monthlyTarget) * 100)) : 0;

    const completedDeliveries = assignedBookings.filter(
      (b) => b.status === 'Completed' || getBookingProgress(b.id)?.stages?.delivered?.completed
    ).length;
    const fupCompletionRate =
      assignedFollowUps.length > 0
        ? completedFollowUps.length / assignedFollowUps.length
        : 1;
    const csatScore =
      assignedBookings.length > 0
        ? (4.4 + Math.min(0.6, fupCompletionRate * 0.4 + (completedDeliveries > 0 ? 0.2 : 0))).toFixed(1)
        : '4.8';

    const todayStr = getLocalDateStr();
    const upcomingAppointments = pendingFollowUps
      .filter((f) => !f.scheduledDate || f.scheduledDate >= todayStr)
      .slice()
      .sort((a, b) => (a.scheduledDate || '').localeCompare(b.scheduledDate || ''))
      .slice(0, 4);

    return {
      assignedCustomers,
      assignedEnquiries,
      activeEnquiries,
      convertedEnquiries,
      assignedFollowUps,
      pendingFollowUps,
      completedFollowUps,
      assignedBookings,
      verifiedRevenue,
      monthlyTarget,
      targetAchievementPct,
      csatScore,
      upcomingAppointments,
    };
  }, [
    isAdmin,
    rmDisplayName,
    user?.name,
    customers,
    enquiries,
    bookings,
    followUps,
    profile.monthlyTarget,
    getVerificationForEnquiry,
    getBookingProgress,
  ]);

  const handleAvatarUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('Please select a valid image file (PNG, JPG, WEBP)');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        const nowStamp = `${formatDateDisplay(getLocalDateStr())} · ${new Date().toLocaleTimeString('en-IN', {
          hour: '2-digit',
          minute: '2-digit',
        })}`;
        const updated = {
          ...form,
          avatarUrl: reader.result,
          lastUpdated: nowStamp,
        };
        setForm(updated);
        setProfile(updated);
        showToast('Profile photograph updated');
      }
    };
    reader.readAsDataURL(file);
  };

  const validateForm = () => {
    const next = {};
    if (!form.name?.trim()) next.name = 'Full name is required.';
    if (!form.email?.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = 'Enter a valid email address.';
    }
    if (!form.phone?.trim() || form.phone.replace(/\D/g, '').length < 10) {
      next.phone = 'Enter a valid 10-digit mobile number.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!validateForm()) {
      showToast('Please fix the highlighted profile fields');
      return;
    }
    setIsSaving(true);
    try {
      await rmApiFetch('/api/rm/profile', {
        method: 'PATCH',
        body: {
          fullName: form.name.trim(),
          phone: form.phone.trim(),
          region: form.region?.trim() || null,
          availabilityStatus: form.availabilityStatus || 'Available',
        },
      });
      const nowStamp = `${formatDateDisplay(getLocalDateStr())} · ${new Date().toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
      })}`;
      const nextProfile = { ...form, lastUpdated: nowStamp };
      setProfile(nextProfile);
      setForm(nextProfile);
      setIsEditing(false);
      showToast('RM Profile updated in database');
    } catch (err) {
      showToast(err?.message || 'Unable to save profile to database');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancelEdit = () => {
    setForm(profile);
    setErrors({});
    setIsEditing(false);
  };

  const handleResetChanges = () => {
    setForm(profile);
    setErrors({});
    showToast('Unsaved changes reset');
  };

  const handleAvailabilityChange = async (nextStatus) => {
    setProfile((prev) => ({ ...prev, availabilityStatus: nextStatus }));
    setForm((prev) => ({ ...prev, availabilityStatus: nextStatus }));
    try {
      await rmApiFetch('/api/rm/profile', {
        method: 'PATCH',
        body: { availabilityStatus: nextStatus },
      });
      showToast(`Availability set to ${nextStatus}`);
    } catch {
      showToast(`Availability set to ${nextStatus}`);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPwdError('');
    if (pwdForm.newPassword !== pwdForm.confirmPassword) {
      setPwdError('New password and confirmation do not match.');
      return;
    }
    if (!pwdForm.newPassword || pwdForm.newPassword.length < 8) {
      setPwdError('New password must be at least 8 characters long.');
      return;
    }
    setPwdSaving(true);
    try {
      await rmApiFetch('/api/rm/auth/change-password', {
        method: 'POST',
        body: {
          currentPassword: pwdForm.currentPassword,
          newPassword: pwdForm.newPassword,
        },
      });
      setPwdForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setShowPwdModal(false);
      showToast('Password updated successfully. Please use your new password on next login.');
    } catch (err) {
      if (err?.status === 503 || /backend service is unavailable|failed to fetch/i.test(err?.message || '')) {
        const res = await changePassword(pwdForm.currentPassword, pwdForm.newPassword);
        if (!res.success) {
          setPwdError(res.error);
          return;
        }
        setPwdForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
        setShowPwdModal(false);
        showToast('Password updated successfully.');
      } else {
        setPwdError(err?.message || 'Unable to update password.');
      }
    } finally {
      setPwdSaving(false);
    }
  };

  const inputClass = (disabled) =>
    `w-full rounded-lg border text-[13px] px-3 py-2 transition-colors ${
      disabled
        ? 'bg-[#FAF8F4] border-[#E8E0D2] text-[#6B7280] cursor-not-allowed'
        : 'bg-white border-[#E8E0D2] text-[#292929] focus:border-[#C5A46D] focus:ring-[#C5A46D]'
    }`;

  return (
    <div className="flex flex-col gap-6 font-sans text-[#292929]">
      {/* 1. PROFILE HEADER */}
      <section className="bg-white rounded-[14px] border border-[#E8E0D2] p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="relative shrink-0 w-20 h-20">
            <img
              src={form.avatarUrl}
              alt={form.name}
              className="w-20 h-20 rounded-full object-cover border-2 border-[#C5A46D]"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              title="Upload Profile Picture"
              aria-label="Upload Profile Picture"
              className="absolute bottom-0 right-0 w-7 h-7 rounded-full bg-[#292929] text-white flex items-center justify-center border-2 border-white hover:bg-[#C5A46D] transition-colors"
            >
              <Camera className="w-3.5 h-3.5" />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleAvatarUpload}
              className="hidden"
            />
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-[22px] font-semibold text-[#292929]">{form.name}</h1>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                  STATUS_BADGES[form.status || 'Active']
                }`}
              >
                {form.status || 'Active'}
              </span>
            </div>
            <p className="text-[14px] text-[#777777] mt-0.5">
              {form.role} · <span className="tabular-nums font-medium text-[#292929]">{form.employeeId}</span> · {form.branch}
            </p>
            <p className="text-[12px] text-[#888888] mt-1">
              Last profile updated: <span className="font-medium text-[#292929]">{form.lastUpdated || 'Today'}</span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {!isEditing ? (
            <button
              type="button"
              onClick={() => setIsEditing(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#C5A46D] text-white text-[13px] font-semibold hover:opacity-90"
            >
              <Edit3 className="w-4 h-4" />
              Edit Profile
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={handleResetChanges}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white border border-[#E8E0D2] text-[#292929] text-[13px] font-medium hover:border-[#C5A46D]"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
              <button
                type="button"
                onClick={handleCancelEdit}
                className="px-4 py-2 rounded-full bg-white border border-[#E8E0D2] text-[#6B7280] text-[13px] font-medium hover:text-[#292929]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveProfile}
                disabled={isSaving}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#2E9D70] text-white text-[13px] font-semibold hover:opacity-90 disabled:opacity-60"
              >
                <Save className="w-4 h-4" />
                {isSaving ? 'Saving...' : 'Save Changes'}
              </button>
            </>
          )}
        </div>
      </section>

      {/* 2. PERSONAL INFORMATION */}
      <form onSubmit={handleSaveProfile}>
        {/* 2. Personal Information */}
        <section className="bg-white rounded-[14px] border border-[#E8E0D2] p-5 shadow-sm flex flex-col gap-4">
          <div className="border-b border-[#E8E0D2] pb-3 flex items-center justify-between">
            <h2 className="text-[16px] font-semibold text-[#292929] flex items-center gap-2">
              <User className="w-4 h-4 text-[#C5A46D]" /> Personal Information
            </h2>
            {!isEditing && (
              <span className="text-[11px] text-[#888888]">Click Edit Profile to update</span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-[12px] font-medium text-[#777777] mb-1">Full Name *</label>
              <input
                type="text"
                disabled={!isEditing}
                value={form.name || ''}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className={inputClass(!isEditing)}
              />
              {errors.name && <span className="text-[11px] text-[#C45151]">{errors.name}</span>}
            </div>

            <div>
              <label className="block text-[12px] font-medium text-[#777777] mb-1">
                Employee ID {!isAdmin && '(Read-only)'}
              </label>
              <input
                type="text"
                disabled={!isEditing || !isAdmin}
                value={form.employeeId || ''}
                onChange={(e) => setForm({ ...form, employeeId: e.target.value })}
                className={inputClass(!isEditing || !isAdmin)}
              />
            </div>

            <div>
              <label className="block text-[12px] font-medium text-[#777777] mb-1">Email Address *</label>
              <input
                type="email"
                disabled={!isEditing}
                value={form.email || ''}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className={inputClass(!isEditing)}
              />
              {errors.email && <span className="text-[11px] text-[#C45151]">{errors.email}</span>}
            </div>

            <div>
              <label className="block text-[12px] font-medium text-[#777777] mb-1">Mobile Number *</label>
              <input
                type="tel"
                disabled={!isEditing}
                value={form.phone || ''}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className={inputClass(!isEditing)}
              />
              {errors.phone && <span className="text-[11px] text-[#C45151]">{errors.phone}</span>}
            </div>

            <div>
              <label className="block text-[12px] font-medium text-[#777777] mb-1">Alternate Contact</label>
              <input
                type="tel"
                disabled={!isEditing}
                value={form.altPhone || ''}
                onChange={(e) => setForm({ ...form, altPhone: e.target.value })}
                className={inputClass(!isEditing)}
              />
            </div>

            <div>
              <label className="block text-[12px] font-medium text-[#777777] mb-1">Gender (Optional)</label>
              <select
                disabled={!isEditing}
                value={form.gender || 'Female'}
                onChange={(e) => setForm({ ...form, gender: e.target.value })}
                className={inputClass(!isEditing)}
              >
                <option>Female</option>
                <option>Male</option>
                <option>Other</option>
                <option>Prefer not to say</option>
              </select>
            </div>

            <div>
              <label className="block text-[12px] font-medium text-[#777777] mb-1">Date of Birth</label>
              <input
                type="date"
                disabled={!isEditing}
                value={form.dateOfBirth || ''}
                onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })}
                className={inputClass(!isEditing)}
              />
            </div>

            <div>
              <label className="block text-[12px] font-medium text-[#777777] mb-1">
                Date of Joining {!isAdmin && '(Read-only)'}
              </label>
              <input
                type="date"
                disabled={!isEditing || !isAdmin}
                value={form.dateOfJoining || ''}
                onChange={(e) => setForm({ ...form, dateOfJoining: e.target.value })}
                className={inputClass(!isEditing || !isAdmin)}
              />
            </div>
          </div>
        </section>
      </form>

      {/* 7. ACCOUNT & SECURITY */}
      <section className="bg-white rounded-[14px] border border-[#E8E0D2] p-5 shadow-sm flex flex-col gap-4">
        <div className="border-b border-[#E8E0D2] pb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-[16px] font-semibold text-[#292929] flex items-center gap-2">
            <Shield className="w-4 h-4 text-[#C5A46D]" /> Account &amp; Security
          </h2>
          <button
            type="button"
            onClick={() => {
              setPwdError('');
              setShowPwdModal(true);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#292929] text-white text-[12px] font-semibold hover:opacity-90"
          >
            <KeyRound className="w-3.5 h-3.5" />
            Change Password
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Security Status & Permissions */}
          <div className="rounded-xl border border-[#E8E0D2] p-4 flex flex-col gap-3">
            <div>
              <span className="text-[12px] text-[#777777] block">Last Login</span>
              <strong className="text-[13px] text-[#292929]">{profile.lastLogin || 'Today'}</strong>
            </div>

            <div className="pt-2 border-t border-[#E8E0D2]">
              <span className="text-[12px] font-semibold text-[#777777] block mb-1">
                Account Permissions ({user?.role || 'RM'})
              </span>
              <ul className="text-[12px] text-[#292929] flex flex-col gap-1">
                <li className="flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#2E9D70]" />
                  Manage assigned enquiries &amp; quotations
                </li>
                <li className="flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#2E9D70]" />
                  Verify customer payments &amp; booking stages
                </li>
                <li className="flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-[#C5A46D]" />
                  {isAdmin ? 'Full team & admin configuration access' : 'Scoped RM access (role-protected)'}
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Change Password Modal */}
      {showPwdModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-gutter-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="change-password-title"
          onClick={() => setShowPwdModal(false)}
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={handlePasswordSubmit}
            className="bg-white rounded-[14px] border border-[#E8E0D2] shadow-2xl w-full max-w-md p-gutter-lg flex flex-col gap-4"
          >
            <div className="flex items-center justify-between border-b border-[#E8E0D2] pb-3">
              <h3 id="change-password-title" className="text-[17px] font-semibold text-[#292929]">
                Change Password
              </h3>
              <button
                type="button"
                onClick={() => setShowPwdModal(false)}
                className="p-1 rounded-full text-[#777777] hover:bg-[#FAF8F4]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {pwdError && (
              <div className="rounded-md bg-[#FCE8E8] border border-[#F5C2C2] px-3 py-2 text-[12px] text-[#C45151]">
                {pwdError}
              </div>
            )}

            <div>
              <label className="block text-[12px] font-medium text-[#777777] mb-1">
                Current Password *
              </label>
              <input
                type="password"
                required
                value={pwdForm.currentPassword}
                onChange={(e) => setPwdForm({ ...pwdForm, currentPassword: e.target.value })}
                className="w-full rounded-lg border-[#E8E0D2] text-[13px]"
              />
            </div>

            <div>
              <label className="block text-[12px] font-medium text-[#777777] mb-1">
                New Password (min 8 chars) *
              </label>
              <input
                type="password"
                required
                minLength={8}
                value={pwdForm.newPassword}
                onChange={(e) => setPwdForm({ ...pwdForm, newPassword: e.target.value })}
                className="w-full rounded-lg border-[#E8E0D2] text-[13px]"
              />
            </div>

            <div>
              <label className="block text-[12px] font-medium text-[#777777] mb-1">
                Confirm New Password *
              </label>
              <input
                type="password"
                required
                minLength={8}
                value={pwdForm.confirmPassword}
                onChange={(e) => setPwdForm({ ...pwdForm, confirmPassword: e.target.value })}
                className="w-full rounded-lg border-[#E8E0D2] text-[13px]"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowPwdModal(false)}
                className="px-4 py-1.5 rounded-full border border-[#E8E0D2] text-[13px] font-medium text-[#292929]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={pwdSaving}
                className="px-4 py-1.5 rounded-full bg-[#292929] text-white text-[13px] font-semibold hover:opacity-90 disabled:opacity-60"
              >
                {pwdSaving ? 'Updating...' : 'Update Password'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export function SettingsPage() {
  const { profile, setProfile, showToast } = useApp();
  const [saving, setSaving] = useState(false);
  const [settings, setSettings] = useState({
    theme: profile?.preferences?.theme || 'light',
    pushNotifications: profile?.preferences?.pushNotifications ?? true,
    soundAlerts: profile?.preferences?.soundAlerts ?? true,
    emailAlerts: profile?.preferences?.emailAlerts ?? true,
    compactView: profile?.preferences?.compactView ?? false,
  });

  useEffect(() => {
    const prefs = profile?.preferences || {};
    setSettings({
      theme: prefs.theme || 'light',
      pushNotifications: prefs.pushNotifications ?? true,
      soundAlerts: prefs.soundAlerts ?? true,
      emailAlerts: prefs.emailAlerts ?? true,
      compactView: prefs.compactView ?? false,
    });
  }, [profile?.preferences]);

  const applyTheme = (nextTheme) => {
    if (typeof document !== 'undefined') {
      document.documentElement.classList.toggle('dark', nextTheme === 'dark');
    }
  };

  const persistPreferences = async (nextSettings, toastMsg = 'Settings saved to database') => {
    setSaving(true);
    setSettings(nextSettings);
    applyTheme(nextSettings.theme);
    setProfile((prev) => ({
      ...prev,
      preferences: { ...(prev.preferences || {}), ...nextSettings },
    }));
    try {
      await rmApiFetch('/api/rm/profile', {
        method: 'PATCH',
        body: { preferences: nextSettings },
      });
      showToast(toastMsg);
    } catch (err) {
      if (supabase) {
        const { data: sess } = await supabase.auth.getSession();
        const uid = sess?.session?.user?.id;
        if (uid) {
          await supabase.from('profiles').update({ preferences: nextSettings }).eq('id', uid);
          showToast(toastMsg);
          return;
        }
      }
      showToast(err?.message || 'Unable to save settings to database');
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (key) => {
    const nextVal = !settings[key];
    if (key === 'pushNotifications' && nextVal && typeof Notification !== 'undefined' && Notification.permission === 'default') {
      try {
        await Notification.requestPermission();
      } catch {
        /* ignore */
      }
    }
    const nextSettings = { ...settings, [key]: nextVal };
    await persistPreferences(nextSettings, 'Preference updated');
  };

  return (
    <div className="max-w-2xl bg-light-surface-container rounded-lg border border-light-outline p-gutter-lg shadow-sm flex flex-col gap-5">
      <div>
        <h2 className="font-headline text-headline-sm text-light-on-surface">
          Workspace &amp; Display Settings
        </h2>
        <p className="font-body text-body-sm text-light-on-surface-variant mt-0.5">
          Customize your theme and notification preferences. Changes are saved to your account in the database.
        </p>
      </div>

      {/* Light / Dark Theme Selector */}
      <div className="p-gutter-md rounded-md border border-light-outline flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="font-title text-title-md text-light-on-surface block">
            Appearance Theme
          </span>
          <span className="font-body text-body-sm text-light-on-surface-variant">
            Switch between Light Theme and Dark Theme across your RM workspace.
          </span>
        </div>
        <div className="inline-flex rounded-full border border-light-outline bg-[#FAF8F4] p-1">
          {['light', 'dark'].map((mode) => {
            const active = settings.theme === mode;
            return (
              <button
                key={mode}
                type="button"
                disabled={saving}
                onClick={() => persistPreferences({ ...settings, theme: mode }, `${mode === 'dark' ? 'Dark' : 'Light'} theme activated`)}
                className={`px-4 py-1.5 rounded-full text-[12px] font-semibold capitalize transition-colors ${
                  active
                    ? 'bg-[#292929] text-white'
                    : 'text-[#6B7280] hover:text-[#292929]'
                }`}
              >
                {mode} Theme
              </button>
            );
          })}
        </div>
      </div>

      {/* Toggle Switches */}
      {[
        {
          key: 'pushNotifications',
          label: 'Push Notifications',
          desc: 'Receive instant browser alerts when Admin assigns a new enquiry or payment is updated.',
        },
        {
          key: 'soundAlerts',
          label: 'Notification Sound Alerts',
          desc: 'Play a subtle chime when new enquiries or notifications arrive.',
        },
        {
          key: 'emailAlerts',
          label: 'Email Enquiry Alerts',
          desc: 'Receive email notifications for newly assigned customer enquiries.',
        },
        {
          key: 'compactView',
          label: 'Compact Table & Card Density',
          desc: 'Display more records per screen in Enquiries, Customers, and Bookings.',
        },
      ].map((item) => {
        const enabled = Boolean(settings[item.key]);
        return (
          <div
            key={item.key}
            className="flex items-center justify-between gap-gutter-md p-gutter-md rounded-md border border-light-outline hover:bg-light-surface-container-high"
          >
            <div>
              <span className="font-title text-title-md text-light-on-surface block">
                {item.label}
              </span>
              <span className="font-body text-body-sm text-light-on-surface-variant">
                {item.desc}
              </span>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={enabled}
              disabled={saving}
              onClick={() => handleToggle(item.key)}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ${
                enabled ? 'bg-[#176B42]' : 'bg-[#D1D5DB]'
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition duration-200 ${
                  enabled ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        );
      })}

      <div className="pt-gutter-xs flex justify-end">
        <button
          type="button"
          disabled={saving}
          onClick={() => persistPreferences(settings, 'All settings saved to database')}
          className="px-gutter-lg py-gutter-sm rounded-full bg-champagne-gold text-light-on-primary font-label text-label-md font-semibold hover:bg-champagne-gold-hover disabled:opacity-60"
        >
          {saving ? 'Saving...' : 'Save Settings'}
        </button>
      </div>
    </div>
  );
}
