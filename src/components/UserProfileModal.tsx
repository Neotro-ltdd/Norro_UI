import React, { useState } from 'react';
import { 
  User, 
  Mail, 
  Phone, 
  Briefcase, 
  Building2, 
  Camera, 
  Lock, 
  X, 
  Check, 
  ShieldCheck, 
  Sparkles,
  Upload,
  AlertTriangle
} from 'lucide-react';
import { User as UserType, Department } from '../types/user';
import { updateUserProfileApi, uploadProfilePictureApi } from '../api/usersApi';

interface UserProfileModalProps {
  isOpen: boolean;
  currentUser: UserType;
  onClose: () => void;
  onUpdateProfile: (updatedFields: Partial<UserType>) => void;
}

const DEPARTMENTS: Department[] = [
  'Commercial & Cost Management',
  'Estimating & Pre-Contracts',
  'Procurement & Supply Chain',
  'Executive Leadership',
  'External Client / Consultant'
];

export const UserProfileModal: React.FC<UserProfileModalProps> = ({
  isOpen,
  currentUser,
  onClose,
  onUpdateProfile
}) => {
  const [fullName, setFullName] = useState(currentUser.fullName);
  const [email, setEmail] = useState(currentUser.email);
  const [phone, setPhone] = useState(currentUser.phone || '+234 800 000 0000');
  const [jobTitle, setJobTitle] = useState(currentUser.jobTitle || 'Quantity Surveyor');
  const [department, setDepartment] = useState<Department>(currentUser.department || 'Commercial & Cost Management');
  const [avatarUrl, setAvatarUrl] = useState(currentUser.avatarUrl || '');

  // Password fields
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Status & Notifications
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  if (!isOpen) return null;

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setIsSaving(true);
      setErrorMessage(null);
      setSuccessMessage(null);

      // Instant local preview
      const localPreviewUrl = URL.createObjectURL(file);
      setAvatarUrl(localPreviewUrl);

      // HTTP POST /api/users/profile-picture to upload image directly to Cloudinary
      const res = await uploadProfilePictureApi(file);
      if (res?.avatarUrl) {
        setAvatarUrl(res.avatarUrl);
        setSuccessMessage('Photo avatar uploaded to Cloudinary successfully!');
      }
    } catch (err: any) {
      console.warn('Backend avatar upload failed:', err);
      // Keep local preview if offline
    } finally {
      setIsSaving(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (isChangingPassword) {
      if (!newPassword || newPassword.length < 8) {
        setErrorMessage('New password must be at least 8 characters long.');
        return;
      }
      if (newPassword !== confirmPassword) {
        setErrorMessage('New password and confirm password do not match.');
        return;
      }
    }

    setIsSaving(true);

    try {
      const nameParts = fullName.trim().split(' ');
      const firstName = nameParts[0] || fullName;
      const lastName = nameParts.slice(1).join(' ') || '';

      // Direct HTTP PUT /api/users/profile call to C# backend
      await updateUserProfileApi({
        firstName,
        lastName,
        phoneNumber: phone,
        jobTitle,
        department,
        avatarUrl
      });

      onUpdateProfile({
        fullName,
        email,
        phone,
        jobTitle,
        department,
        avatarUrl
      });

      setSuccessMessage('Your profile information has been successfully updated in database!');
      setTimeout(() => {
        onClose();
      }, 1200);
    } catch (err: any) {
      console.warn('API update profile warning, updating locally:', err);
      onUpdateProfile({
        fullName,
        email,
        phone,
        jobTitle,
        department,
        avatarUrl
      });
      setSuccessMessage('Profile updated locally in workspace.');
      setTimeout(() => {
        onClose();
      }, 1000);
    } finally {
      setIsSaving(false);
    }
  };

  const getInitials = (name: string) => {
    if (!name) return 'QS';
    const parts = name.trim().split(' ');
    if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    return parts[0].substring(0, 2).toUpperCase();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md font-sans">
      <div className="bg-surface-card rounded-3xl shadow-2xl border border-surface-edge/30 w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Modal Header */}
        <div className="px-8 py-6 bg-surface-dark text-white flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center space-x-3">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-brand-600 to-blue-500 flex items-center justify-center shadow-md">
              <User className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-black text-white tracking-tight">Account Profile Settings</h3>
              <p className="text-xs text-white/30">Update your personal information, job role, and photo</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-white/30 hover:text-white hover:bg-surface-dark/80 rounded-xl transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body / Scrollable Form */}
        <form onSubmit={handleSubmit} className="p-8 space-y-6 overflow-y-auto flex-1 text-white">
          
          {/* Notification Messages */}
          {successMessage && (
            <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-800 text-xs font-bold flex items-center space-x-2">
              <Check className="w-4 h-4 text-emerald-600 flex-shrink-0" />
              <span>{successMessage}</span>
            </div>
          )}

          {errorMessage && (
            <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold flex items-center space-x-2">
              <AlertTriangle className="w-4 h-4 text-rose-600 flex-shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Profile Picture Header Section */}
          <div className="flex items-center space-x-6 p-4 rounded-2xl bg-surface-dark/40 border border-surface-edge/30/80">
            <div className="relative group">
              {avatarUrl ? (
                <img 
                  src={avatarUrl} 
                  alt={fullName} 
                  className="w-20 h-20 rounded-2xl object-cover ring-4 ring-white shadow-md"
                />
              ) : (
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-brand-600 via-brand-500 to-blue-600 text-white font-black text-2xl flex items-center justify-center ring-4 ring-white shadow-md">
                  {getInitials(fullName)}
                </div>
              )}

              <label 
                htmlFor="avatar-input" 
                className="absolute -bottom-2 -right-2 p-2 bg-surface-dark hover:bg-brand-600 text-white rounded-xl shadow-lg cursor-pointer transition-colors"
                title="Upload Profile Picture"
              >
                <Camera className="w-4 h-4" />
                <input 
                  id="avatar-input" 
                  type="file" 
                  accept="image/*" 
                  onChange={handleAvatarUpload}
                  className="hidden" 
                />
              </label>
            </div>

            <div>
              <h4 className="text-base font-extrabold text-white">{fullName || 'Quantity Surveyor'}</h4>
              <p className="text-xs text-white/40 font-medium">{jobTitle} • {department}</p>
              <div className="mt-2 flex items-center space-x-2">
                <span className="px-2.5 py-1 bg-teal-500/15 text-teal-800 font-bold text-[10px] rounded-lg border border-teal-500/20">
                  📐 {currentUser.role}
                </span>
                <span className="text-[11px] text-white/30 font-medium">Click camera icon to change photo</span>
              </div>
            </div>
          </div>

          {/* Input Fields Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Full Name */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-white/70 mb-2">
                Full Name
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-white/30">
                  <User className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-surface-dark/40 border border-surface-edge/30 rounded-xl text-white font-semibold focus:outline-none focus:ring-2 focus:ring-brand-500 text-xs"
                />
              </div>
            </div>

            {/* Email Address */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-white/70 mb-2">
                Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-white/30">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-surface-dark/40 border border-surface-edge/30 rounded-xl text-white font-semibold focus:outline-none focus:ring-2 focus:ring-brand-500 text-xs"
                />
              </div>
            </div>

            {/* Phone Number */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-white/70 mb-2">
                Phone Number
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-white/30">
                  <Phone className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-surface-dark/40 border border-surface-edge/30 rounded-xl text-white font-semibold focus:outline-none focus:ring-2 focus:ring-brand-500 text-xs"
                />
              </div>
            </div>

            {/* Job Title */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-white/70 mb-2">
                Job Title / Designational Role
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-white/30">
                  <Briefcase className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  required
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-surface-dark/40 border border-surface-edge/30 rounded-xl text-white font-semibold focus:outline-none focus:ring-2 focus:ring-brand-500 text-xs"
                />
              </div>
            </div>

            {/* Department */}
            <div className="md:col-span-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-white/70 mb-2">
                Department / Business Unit
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-white/30">
                  <Building2 className="w-4 h-4" />
                </div>
                <select
                  value={department}
                  onChange={(e) => setDepartment(e.target.value as Department)}
                  className="w-full pl-10 pr-4 py-3 bg-surface-dark/40 border border-surface-edge/30 rounded-xl text-white font-semibold focus:outline-none focus:ring-2 focus:ring-brand-500 text-xs cursor-pointer"
                >
                  {DEPARTMENTS.map(dept => (
                    <option key={dept} value={dept}>{dept}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Change Password Section */}
          <div className="pt-4 border-t border-surface-edge/30">
            <button
              type="button"
              onClick={() => setIsChangingPassword(!isChangingPassword)}
              className="flex items-center space-x-2 text-xs font-bold text-brand-300 hover:text-brand-400 transition-colors"
            >
              <Lock className="w-4 h-4" />
              <span>{isChangingPassword ? 'Cancel Password Change' : 'Security: Change Account Password'}</span>
            </button>

            {isChangingPassword && (
              <div className="mt-4 p-4 rounded-2xl bg-surface-dark/40 border border-surface-edge/30 space-y-4">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-white/50 mb-1">
                    Current Password
                  </label>
                  <input
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-surface-card border border-surface-edge/30 rounded-xl text-xs font-medium focus:ring-2 focus:ring-brand-500"
                    placeholder="••••••••"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-white/50 mb-1">
                      New Password (Min 8 chars)
                    </label>
                    <input
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-surface-card border border-surface-edge/30 rounded-xl text-xs font-medium focus:ring-2 focus:ring-brand-500"
                      placeholder="••••••••"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-white/50 mb-1">
                      Confirm New Password
                    </label>
                    <input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-surface-card border border-surface-edge/30 rounded-xl text-xs font-medium focus:ring-2 focus:ring-brand-500"
                      placeholder="••••••••"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="pt-4 border-t border-surface-edge/30 flex items-center justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl border border-surface-edge/40 text-white/70 font-bold text-xs hover:bg-surface-dark/60 transition-all"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSaving}
              className="px-6 py-2.5 rounded-xl bg-surface-dark hover:bg-brand-600 text-white font-bold text-xs shadow-lg transition-all flex items-center space-x-2 disabled:opacity-50"
            >
              {isSaving ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <Check className="w-4 h-4" />
                  <span>Save Profile Changes</span>
                </>
              )}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};
