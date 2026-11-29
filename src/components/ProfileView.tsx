import React, { useState, useRef, useEffect } from 'react';
import { 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  Globe, 
  Briefcase, 
  Calendar, 
  Sparkles, 
  Camera, 
  Trash2, 
  Save, 
  X, 
  Check, 
  AlertCircle, 
  Loader2, 
  Flame, 
  FileText, 
  ShieldCheck, 
  ArrowLeft,
  AtSign,
  CheckCircle2,
  Upload,
  RefreshCw
} from 'lucide-react';
import { UserProfile, Note } from '../types';

interface ProfileViewProps {
  user: UserProfile;
  notes: Note[];
  onUpdateUser: (updatedProfile: Partial<UserProfile>) => Promise<boolean | void> | void;
  onNavigate: (view: string) => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  user,
  notes,
  onUpdateUser,
  onNavigate,
}) => {
  // Mode: View or Edit
  const [isEditing, setIsEditing] = useState(false);

  // Form Fields
  const [fullName, setFullName] = useState(user.full_name || user.name || '');
  const [username, setUsername] = useState(user.username || 'kishor');
  const [email, setEmail] = useState(user.email || '');
  const [phone, setPhone] = useState(user.phone || '');
  const [dateOfBirth, setDateOfBirth] = useState(user.date_of_birth || '');
  const [gender, setGender] = useState(user.gender || 'Prefer not to say');
  const [location, setLocation] = useState(user.location || '');
  const [bio, setBio] = useState(user.bio || '');
  const [website, setWebsite] = useState(user.website || '');
  const [profession, setProfession] = useState(user.profession || '');

  // Photo Upload & Preview State
  const [previewAvatar, setPreviewAvatar] = useState<string | null>(null);
  const [pendingImageFile, setPendingImageFile] = useState<File | null>(null);
  const [pendingBase64, setPendingBase64] = useState<string | null>(null);

  // Loading & Feedback States
  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);
  const [isRemovingPhoto, setIsRemovingPhoto] = useState(false);
  const [isRemoveConfirmOpen, setIsRemoveConfirmOpen] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sync state if user prop changes
  useEffect(() => {
    setFullName(user.full_name || user.name || '');
    setUsername(user.username || 'kishor');
    setEmail(user.email || '');
    setPhone(user.phone || '');
    setDateOfBirth(user.date_of_birth || '');
    setGender(user.gender || 'Prefer not to say');
    setLocation(user.location || '');
    setBio(user.bio || '');
    setWebsite(user.website || '');
    setProfession(user.profession || '');
  }, [user]);

  // Dismiss feedback messages automatically
  useEffect(() => {
    if (successMessage) {
      const timer = setTimeout(() => setSuccessMessage(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [successMessage]);

  useEffect(() => {
    if (errorMessage) {
      const timer = setTimeout(() => setErrorMessage(null), 6000);
      return () => clearTimeout(timer);
    }
  }, [errorMessage]);

  // Calculate Profile Completion Percentage
  const completionCriteria = [
    { label: 'Full Name', met: Boolean((fullName || user.name)?.trim()), weight: 15 },
    { label: 'Username', met: Boolean((username || user.username)?.trim()), weight: 10 },
    { label: 'Email Address', met: Boolean((email || user.email)?.trim()), weight: 15 },
    { label: 'Profile Photo', met: Boolean(user.avatar || previewAvatar), weight: 15 },
    { label: 'Profession', met: Boolean((profession || user.profession)?.trim()), weight: 10 },
    { label: 'Bio / About Me', met: Boolean((bio || user.bio)?.trim()), weight: 15 },
    { label: 'Location', met: Boolean((location || user.location)?.trim()), weight: 10 },
    { label: 'Website', met: Boolean((website || user.website)?.trim()), weight: 10 },
  ];

  const completionPercentage = completionCriteria.reduce(
    (acc, curr) => acc + (curr.met ? curr.weight : 0),
    0
  );

  // Handle Photo Selection
  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setErrorMessage(null);
    setSuccessMessage(null);

    // Validate type
    const validMimes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    if (!validMimes.includes(file.type.toLowerCase())) {
      setErrorMessage('Invalid file format. Please upload a JPEG, PNG, WebP, or GIF image.');
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    // Validate size: max 5MB
    const MAX_BYTES = 5 * 1024 * 1024;
    if (file.size > MAX_BYTES) {
      setErrorMessage(`Image is too large (${(file.size / (1024 * 1024)).toFixed(1)}MB). Maximum allowed size is 5MB.`);
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    // Create local preview and read base64
    const reader = new FileReader();
    reader.onload = () => {
      const base64Result = reader.result as string;
      setPendingImageFile(file);
      setPendingBase64(base64Result);
      setPreviewAvatar(base64Result);
    };
    reader.onerror = () => {
      setErrorMessage('Failed to read image file. Please try again.');
    };
    reader.readAsDataURL(file);
  };

  // Upload Photo directly or Commit Pending Photo
  const handleSavePhotoImmediately = async () => {
    if (!pendingBase64) return;
    setIsUploadingPhoto(true);
    setErrorMessage(null);

    try {
      const res = await fetch('/api/profile/avatar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: pendingBase64,
          mimeType: pendingImageFile?.type || 'image/jpeg',
          fileName: pendingImageFile?.name || 'avatar.jpg',
          userId: user.user_id || 'user_kishor_01',
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to upload profile photo');
      }

      const newAvatarUrl = data.avatar_url;
      await onUpdateUser({
        avatar: newAvatarUrl,
        avatar_url: newAvatarUrl,
      });

      setPreviewAvatar(null);
      setPendingImageFile(null);
      setPendingBase64(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      setSuccessMessage('Profile photo updated successfully.');
    } catch (err: any) {
      setErrorMessage(err.message || 'An error occurred while uploading your photo.');
    } finally {
      setIsUploadingPhoto(false);
    }
  };

  const handleCancelPhotoPreview = () => {
    setPreviewAvatar(null);
    setPendingImageFile(null);
    setPendingBase64(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // Remove Photo Trigger
  const handleRemovePhoto = () => {
    setIsRemoveConfirmOpen(true);
  };

  const executeRemovePhoto = async () => {
    setIsRemoveConfirmOpen(false);
    setIsRemovingPhoto(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      const res = await fetch(`/api/profile/avatar?userId=${encodeURIComponent(user.user_id || 'user_kishor_01')}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to remove profile photo');
      }

      const defaultAvatar = data.avatar_url;
      await onUpdateUser({
        avatar: defaultAvatar,
        avatar_url: defaultAvatar,
      });

      setPreviewAvatar(null);
      setPendingImageFile(null);
      setPendingBase64(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      setSuccessMessage('Profile photo removed.');
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to remove profile photo.');
    } finally {
      setIsRemovingPhoto(false);
    }
  };

  // Save All Changes (Profile Information + Photo if pending)
  const handleSaveChanges = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (isSaving) return;

    setErrorMessage(null);
    setSuccessMessage(null);

    // 1. Validation
    const cleanName = fullName.trim();
    if (!cleanName) {
      setErrorMessage('Full Name is required and cannot be left blank.');
      return;
    }

    const cleanUsername = username.trim().replace(/^@/, '');
    if (!cleanUsername) {
      setErrorMessage('Username is required.');
      return;
    }
    if (!/^[a-zA-Z0-9_]{2,40}$/.test(cleanUsername)) {
      setErrorMessage('Username must be 2-40 characters long and contain only letters, numbers, or underscores.');
      return;
    }

    const cleanEmail = email.trim();
    if (!cleanEmail) {
      setErrorMessage('Email address is required.');
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(cleanEmail)) {
      setErrorMessage('Please enter a valid email address (e.g., alex@example.com).');
      return;
    }

    if (website.trim()) {
      const web = website.trim();
      if (!/^https?:\/\/.+/i.test(web) && !/^www\..+/i.test(web)) {
        setErrorMessage('Website must start with http://, https://, or www.');
        return;
      }
    }

    setIsSaving(true);

    try {
      let finalAvatarUrl = user.avatar_url || user.avatar;

      // 2. Upload photo if pending
      if (pendingBase64) {
        const photoRes = await fetch('/api/profile/avatar', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            imageBase64: pendingBase64,
            mimeType: pendingImageFile?.type || 'image/jpeg',
            fileName: pendingImageFile?.name || 'avatar.jpg',
            userId: user.user_id || 'user_kishor_01',
          }),
        });
        const photoData = await photoRes.json();
        if (!photoRes.ok) {
          throw new Error(photoData.error || 'Failed to upload pending profile photo.');
        }
        finalAvatarUrl = photoData.avatar_url;
        setPreviewAvatar(null);
        setPendingImageFile(null);
        setPendingBase64(null);
        if (fileInputRef.current) fileInputRef.current.value = '';
      }

      // 3. Save profile data to backend database
      const profilePayload = {
        user_id: user.user_id || 'user_kishor_01',
        full_name: cleanName,
        name: cleanName,
        username: cleanUsername,
        email: cleanEmail,
        phone: phone.trim(),
        date_of_birth: dateOfBirth.trim(),
        gender: gender.trim(),
        location: location.trim(),
        bio: bio.trim(),
        website: website.trim(),
        profession: profession.trim(),
        avatar: finalAvatarUrl,
        avatar_url: finalAvatarUrl,
      };

      const res = await fetch('/api/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profilePayload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to save profile changes.');
      }

      // 4. Update parent state
      await onUpdateUser({
        ...profilePayload,
        ...data.profile,
      });

      setSuccessMessage('Profile updated successfully.');
      setIsEditing(false);
    } catch (err: any) {
      setErrorMessage(err.message || 'An unexpected error occurred while saving your profile.');
    } finally {
      setIsSaving(false);
    }
  };

  // Cancel Changes
  const handleCancel = () => {
    setFullName(user.full_name || user.name || '');
    setUsername(user.username || 'kishor');
    setEmail(user.email || '');
    setPhone(user.phone || '');
    setDateOfBirth(user.date_of_birth || '');
    setGender(user.gender || 'Prefer not to say');
    setLocation(user.location || '');
    setBio(user.bio || '');
    setWebsite(user.website || '');
    setProfession(user.profession || '');
    handleCancelPhotoPreview();
    setErrorMessage(null);
    setSuccessMessage(null);
    setIsEditing(false);
  };

  const activeAvatar = previewAvatar || user.avatar_url || user.avatar;

  return (
    <div className="p-4 sm:p-8 max-w-6xl mx-auto space-y-6 animate-in fade-in duration-300">
      {/* Top Header / Breadcrumb */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#253352]">
        <div className="flex items-center gap-3">
          <button
            onClick={() => onNavigate('home')}
            className="p-2 rounded-xl bg-[#131C31] hover:bg-[#1E293B] border border-[#253352] text-[#94A3B8] hover:text-[#F8FAFC] transition-colors"
            title="Return to Dashboard"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono uppercase tracking-[0.25em] text-[#F59E0B] font-bold">
                ACCOUNT // IDENTITY
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-[#F59E0B]" />
              <span className="text-xs text-[#94A3B8] font-mono">Profile Hub</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold font-display uppercase tracking-tight text-[#F8FAFC]">
              User Profile & Credentials
            </h1>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2.5">
          {!isEditing ? (
            <button
              onClick={() => setIsEditing(true)}
              className="px-4 py-2.5 rounded-2xl bg-[#F59E0B] hover:bg-[#D97706] text-black font-bold text-xs uppercase tracking-wider flex items-center gap-2 transition-all shadow-lg shadow-[#F59E0B]/15"
            >
              <User className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>Edit Profile</span>
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={handleCancel}
                disabled={isSaving}
                className="px-4 py-2.5 rounded-2xl bg-[#131C31] hover:bg-[#1E293B] border border-[#253352] text-[#F8FAFC] text-xs font-semibold uppercase tracking-wider transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleSaveChanges()}
                disabled={isSaving}
                className="px-5 py-2.5 rounded-2xl bg-[#F59E0B] hover:bg-[#D97706] text-black font-bold text-xs uppercase tracking-wider flex items-center gap-2 transition-all shadow-lg shadow-[#F59E0B]/15 disabled:opacity-50"
              >
                {isSaving ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4 stroke-[2.5]" />
                    <span>Save Changes</span>
                  </>
                )}
              </button>
            </>
          )}
        </div>
      </div>

      {/* Notifications / Alerts */}
      {successMessage && (
        <div className="p-4 rounded-2xl bg-[#F59E0B]/10 border border-[#F59E0B]/30 text-[#F59E0B] text-xs font-mono flex items-center justify-between animate-in fade-in duration-200">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-[#F59E0B] shrink-0" />
            <span className="font-semibold">{successMessage}</span>
          </div>
          <button onClick={() => setSuccessMessage(null)} className="p-1 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {errorMessage && (
        <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs font-mono flex items-center justify-between animate-in fade-in duration-200">
          <div className="flex items-center gap-2.5">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
            <span>{errorMessage}</span>
          </div>
          <button onClick={() => setErrorMessage(null)} className="p-1 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Hero Bento Identity Card */}
      <div className="bg-[#131C31] border border-[#253352] rounded-3xl p-6 sm:p-8 relative overflow-hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          {/* Avatar and Basic Details */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
            {/* Avatar with Upload Trigger */}
            <div className="relative group">
              <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl overflow-hidden bg-[#0B1120] border-2 border-[#253352] group-hover:border-[#F59E0B]/60 transition-all shadow-xl shadow-black/50 relative">
                <img
                  src={activeAvatar}
                  alt={fullName || 'User Avatar'}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80';
                  }}
                />

                {/* Uploading Spinner Overlay */}
                {(isUploadingPhoto || isRemovingPhoto) && (
                  <div className="absolute inset-0 bg-black/70 flex items-center justify-center">
                    <Loader2 className="w-7 h-7 text-[#F59E0B] animate-spin" />
                  </div>
                )}
              </div>

              {/* Camera Action Badge */}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploadingPhoto || isRemovingPhoto}
                className="absolute -bottom-2 -right-2 p-2 rounded-xl bg-[#F59E0B] hover:bg-[#D97706] text-black shadow-lg shadow-[#F59E0B]/20 transition-transform hover:scale-110"
                title="Upload new profile photo"
              >
                <Camera className="w-4 h-4 stroke-[2.5]" />
              </button>

              {/* Hidden file input */}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={handlePhotoSelect}
                className="hidden"
              />
            </div>

            {/* Name, Username, Profession */}
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <h2 className="text-xl sm:text-2xl font-bold font-display uppercase tracking-tight text-[#F8FAFC]">
                  {fullName || user.name || 'Anonymous User'}
                </h2>
                <span className="text-[10px] font-mono uppercase font-bold tracking-widest px-2 py-0.5 rounded-full text-[#F59E0B] bg-[#F59E0B]/10 border border-[#F59E0B]/40">
                  PRO
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-3 text-xs text-[#94A3B8] font-mono">
                <span className="text-[#F59E0B] font-semibold">@{username}</span>
                <span>•</span>
                <span>{email}</span>
                {location && (
                  <>
                    <span>•</span>
                    <span className="flex items-center gap-1 text-[#F8FAFC]">
                      <MapPin className="w-3 h-3 text-[#94A3B8]" />
                      {location}
                    </span>
                  </>
                )}
              </div>

              <div className="pt-1 flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-1 rounded-xl bg-[#0B1120] border border-[#253352] text-[11px] font-medium text-[#F8FAFC] flex items-center gap-1.5">
                  <Briefcase className="w-3 h-3 text-[#F59E0B]" />
                  <span>{profession || 'Knowledge Architect'}</span>
                </span>
                {website && (
                  <a
                    href={website.startsWith('http') ? website : `https://${website}`}
                    target="_blank"
                    rel="noreferrer"
                    className="px-2.5 py-1 rounded-xl bg-[#0B1120] hover:bg-[#1E293B] border border-[#253352] text-[11px] font-mono text-[#F59E0B] flex items-center gap-1.5 transition-colors"
                  >
                    <Globe className="w-3 h-3" />
                    <span className="truncate max-w-[180px]">{website.replace(/^https?:\/\//, '')}</span>
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Photo Management Buttons */}
          <div className="flex flex-wrap lg:flex-col items-start lg:items-end gap-2.5 pt-4 lg:pt-0 border-t lg:border-t-0 border-[#253352]">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploadingPhoto || isRemovingPhoto}
                className="px-3.5 py-2 rounded-xl bg-[#0B1120] hover:bg-[#1E293B] border border-[#253352] hover:border-[#F59E0B]/50 text-xs text-[#F8FAFC] font-semibold flex items-center gap-1.5 transition-all"
              >
                <Upload className="w-3.5 h-3.5 text-[#F59E0B]" />
                <span>Change Photo</span>
              </button>

              <button
                type="button"
                onClick={handleRemovePhoto}
                disabled={isUploadingPhoto || isRemovingPhoto}
                className="px-3 py-2 rounded-xl bg-[#0B1120] hover:bg-red-950/30 border border-[#253352] hover:border-red-500/50 text-xs text-zinc-400 hover:text-red-300 font-semibold flex items-center gap-1.5 transition-all"
                title="Remove photo and revert to default"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Remove</span>
              </button>
            </div>

            <div className="text-[10px] text-[#94A3B8] font-mono">
              Max 5MB • JPG, PNG, WebP, GIF
            </div>
          </div>
        </div>

        {/* Live Photo Preview Banner if user just selected a new photo */}
        {previewAvatar && (
          <div className="mt-6 p-4 rounded-2xl bg-[#F59E0B]/10 border border-[#F59E0B]/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-in fade-in duration-200">
            <div className="flex items-center gap-3">
              <Sparkles className="w-4 h-4 text-[#F59E0B] shrink-0" />
              <div className="text-xs">
                <span className="font-bold text-[#F8FAFC]">New photo selected for preview.</span>
                <span className="text-[#94A3B8] ml-1.5 hidden sm:inline">
                  Click &quot;Apply Photo&quot; to save immediately, or &quot;Save Changes&quot; with the form.
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCancelPhotoPreview}
                className="px-3 py-1.5 rounded-xl bg-[#0B1120] border border-[#253352] text-[11px] text-zinc-300 hover:text-white"
              >
                Cancel Preview
              </button>
              <button
                type="button"
                onClick={handleSavePhotoImmediately}
                disabled={isUploadingPhoto}
                className="px-3.5 py-1.5 rounded-xl bg-[#F59E0B] hover:bg-[#D97706] text-black text-[11px] font-bold flex items-center gap-1.5 shadow"
              >
                {isUploadingPhoto ? (
                  <>
                    <Loader2 className="w-3 h-3 animate-spin" />
                    <span>Uploading...</span>
                  </>
                ) : (
                  <>
                    <Check className="w-3 h-3 stroke-[3]" />
                    <span>Apply Photo</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Bento Grid Row: Completion Status + Quick Knowledge Stats */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
        {/* Profile Completion Indicator (Span 5) */}
        <div className="md:col-span-5 bg-[#131C31] border border-[#253352] rounded-3xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#F59E0B]" />
                <span className="text-xs font-mono uppercase tracking-widest text-[#F8FAFC] font-bold">
                  Profile Completion
                </span>
              </div>
              <span className="text-sm font-mono font-bold text-[#F59E0B]">
                {completionPercentage}% Complete
              </span>
            </div>

            {/* Progress Bar */}
            <div className="w-full bg-[#0B1120] h-2 rounded-full overflow-hidden border border-[#253352]/60 mb-4">
              <div
                className="h-full bg-gradient-to-r from-[#D97706] to-[#F59E0B] transition-all duration-700 rounded-full"
                style={{ width: `${completionPercentage}%` }}
              />
            </div>

            {/* Checklist items */}
            <div className="grid grid-cols-2 gap-2 text-[11px] font-mono">
              {completionCriteria.map((c, i) => (
                <div
                  key={i}
                  className={`flex items-center gap-1.5 p-1.5 rounded-lg ${
                    c.met ? 'text-[#F8FAFC]' : 'text-[#94A3B8]'
                  }`}
                >
                  <span
                    className={`w-3.5 h-3.5 rounded-full flex items-center justify-center text-[9px] font-bold ${
                      c.met ? 'bg-[#F59E0B] text-black' : 'bg-[#253352] text-[#94A3B8]'
                    }`}
                  >
                    {c.met ? '✓' : '•'}
                  </span>
                  <span className="truncate">{c.label}</span>
                </div>
              ))}
            </div>
          </div>

          <p className="text-[11px] text-[#94A3B8] pt-4 mt-4 border-t border-[#253352]/50">
            {completionPercentage === 100
              ? '✨ Full profile mastery achieved! Your second brain identity is fully optimized.'
              : 'Add optional details to maximize your personalized knowledge synthesis.'}
          </p>
        </div>

        {/* Second Brain Activity & Knowledge Stats (Span 7) */}
        <div className="md:col-span-7 bg-[#131C31] border border-[#253352] rounded-3xl p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-mono uppercase tracking-widest text-[#94A3B8] font-bold">
              Cognitive Synchronization Metrics
            </span>
            <div className="flex items-center gap-1.5 text-[10px] font-mono text-[#F59E0B] bg-[#F59E0B]/10 px-2.5 py-0.5 rounded-full border border-[#F59E0B]/30">
              <ShieldCheck className="w-3 h-3" />
              <span>Database Synced</span>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3.5 rounded-2xl bg-[#0B1120] border border-[#253352]">
              <div className="flex items-center gap-1.5 text-[#F59E0B] text-xs font-bold mb-1">
                <Flame className="w-3.5 h-3.5 fill-[#F59E0B]" />
                <span>Streak</span>
              </div>
              <div className="text-xl font-bold font-mono text-[#F8FAFC]">{user.streakDays} Days</div>
              <div className="text-[10px] text-[#94A3B8] font-mono">Continuous recall</div>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#0B1120] border border-[#253352]">
              <div className="flex items-center gap-1.5 text-indigo-400 text-xs font-bold mb-1">
                <FileText className="w-3.5 h-3.5" />
                <span>Notes</span>
              </div>
              <div className="text-xl font-bold font-mono text-[#F8FAFC]">{notes.length} Active</div>
              <div className="text-[10px] text-[#94A3B8] font-mono">Synthesized</div>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#0B1120] border border-[#253352]">
              <div className="flex items-center gap-1.5 text-[#F59E0B] text-xs font-bold mb-1">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Words</span>
              </div>
              <div className="text-xl font-bold font-mono text-[#F8FAFC]">
                {user.wordsCaptured.toLocaleString()}
              </div>
              <div className="text-[10px] text-[#94A3B8] font-mono">Captured depth</div>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#0B1120] border border-[#253352]">
              <div className="flex items-center gap-1.5 text-emerald-400 text-xs font-bold mb-1">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Health</span>
              </div>
              <div className="text-xl font-bold font-mono text-[#F8FAFC]">{user.knowledgeActivityScore}%</div>
              <div className="text-[10px] text-[#94A3B8] font-mono">Sync rating</div>
            </div>
          </div>

          <div className="flex items-center justify-between text-[10px] font-mono text-[#94A3B8] pt-4 mt-4 border-t border-[#253352]/50">
            <span>USER ID: <code className="text-[#F8FAFC]">{user.user_id || 'user_kishor_01'}</code></span>
            <span>STORAGE: <span className="text-[#F59E0B]">Local Server & File Storage</span></span>
          </div>
        </div>
      </div>

      {/* Main Profile Form */}
      <form onSubmit={handleSaveChanges} className="space-y-6">
        <div className="bg-[#131C31] border border-[#253352] rounded-3xl p-6 sm:p-8 space-y-6">
          <div className="flex items-center justify-between pb-3 border-b border-[#253352]/80">
            <div className="flex items-center gap-2">
              <User className="w-4 h-4 text-[#F59E0B]" />
              <h3 className="text-base font-bold uppercase tracking-tight text-[#F8FAFC] font-display">
                Profile Information
              </h3>
            </div>
            {!isEditing && (
              <span className="text-[11px] font-mono text-[#94A3B8]">
                Read-only mode. Click &quot;Edit Profile&quot; to modify fields.
              </span>
            )}
          </div>

          {/* Form Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* 1. Full Name */}
            <div className="space-y-1.5">
              <label className="text-xs font-mono font-semibold text-[#F8FAFC] flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-[#F59E0B]" />
                  <span>Full Name</span>
                  <span className="text-[#F59E0B]">*</span>
                </span>
                <span className="text-[10px] text-[#94A3B8]">Required</span>
              </label>
              <input
                type="text"
                disabled={!isEditing || isSaving}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Kishor Sharma"
                className={`w-full px-4 py-3 rounded-2xl text-sm transition-all ${
                  isEditing
                    ? 'bg-[#0B1120] border border-[#253352] text-[#F8FAFC] focus:border-[#F59E0B] focus:outline-none'
                    : 'bg-[#101012] border border-[#253352]/40 text-[#94A3B8] cursor-not-allowed'
                }`}
              />
            </div>

            {/* 2. Username */}
            <div className="space-y-1.5">
              <label className="text-xs font-mono font-semibold text-[#F8FAFC] flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <AtSign className="w-3.5 h-3.5 text-[#F59E0B]" />
                  <span>Username</span>
                  <span className="text-[#F59E0B]">*</span>
                </span>
                <span className="text-[10px] text-[#94A3B8]">Unique handle</span>
              </label>
              <div className="relative">
                <span className="absolute left-4 top-3 text-sm text-[#94A3B8] font-mono">@</span>
                <input
                  type="text"
                  disabled={!isEditing || isSaving}
                  value={username}
                  onChange={(e) => setUsername(e.target.value.replace(/[^a-zA-Z0-9_]/g, ''))}
                  placeholder="kishor"
                  className={`w-full pl-8 pr-4 py-3 rounded-2xl text-sm font-mono transition-all ${
                    isEditing
                      ? 'bg-[#0B1120] border border-[#253352] text-[#F8FAFC] focus:border-[#F59E0B] focus:outline-none'
                      : 'bg-[#101012] border border-[#253352]/40 text-[#94A3B8] cursor-not-allowed'
                  }`}
                />
              </div>
            </div>

            {/* 3. Email */}
            <div className="space-y-1.5">
              <label className="text-xs font-mono font-semibold text-[#F8FAFC] flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-[#F59E0B]" />
                  <span>Email Address</span>
                  <span className="text-[#F59E0B]">*</span>
                </span>
                <span className="text-[10px] text-[#94A3B8]">Primary account</span>
              </label>
              <input
                type="email"
                disabled={!isEditing || isSaving}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className={`w-full px-4 py-3 rounded-2xl text-sm transition-all ${
                  isEditing
                    ? 'bg-[#0B1120] border border-[#253352] text-[#F8FAFC] focus:border-[#F59E0B] focus:outline-none'
                    : 'bg-[#101012] border border-[#253352]/40 text-[#94A3B8] cursor-not-allowed'
                }`}
              />
            </div>

            {/* 4. Phone Number */}
            <div className="space-y-1.5">
              <label className="text-xs font-mono font-semibold text-[#F8FAFC] flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-[#F59E0B]" />
                  <span>Phone Number</span>
                </span>
                <span className="text-[10px] text-[#94A3B8]">Optional</span>
              </label>
              <input
                type="tel"
                disabled={!isEditing || isSaving}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+1 (555) 000-0000"
                className={`w-full px-4 py-3 rounded-2xl text-sm font-mono transition-all ${
                  isEditing
                    ? 'bg-[#0B1120] border border-[#253352] text-[#F8FAFC] focus:border-[#F59E0B] focus:outline-none'
                    : 'bg-[#101012] border border-[#253352]/40 text-[#94A3B8] cursor-not-allowed'
                }`}
              />
            </div>

            {/* 5. Job / Profession */}
            <div className="space-y-1.5">
              <label className="text-xs font-mono font-semibold text-[#F8FAFC] flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <Briefcase className="w-3.5 h-3.5 text-[#F59E0B]" />
                  <span>Job / Profession</span>
                </span>
                <span className="text-[10px] text-[#94A3B8]">Optional</span>
              </label>
              <input
                type="text"
                disabled={!isEditing || isSaving}
                value={profession}
                onChange={(e) => setProfession(e.target.value)}
                placeholder="e.g. Staff AI Engineer & Knowledge Architect"
                className={`w-full px-4 py-3 rounded-2xl text-sm transition-all ${
                  isEditing
                    ? 'bg-[#0B1120] border border-[#253352] text-[#F8FAFC] focus:border-[#F59E0B] focus:outline-none'
                    : 'bg-[#101012] border border-[#253352]/40 text-[#94A3B8] cursor-not-allowed'
                }`}
              />
            </div>

            {/* 6. Location */}
            <div className="space-y-1.5">
              <label className="text-xs font-mono font-semibold text-[#F8FAFC] flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#F59E0B]" />
                  <span>Location</span>
                </span>
                <span className="text-[10px] text-[#94A3B8]">Optional</span>
              </label>
              <input
                type="text"
                disabled={!isEditing || isSaving}
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. San Francisco, CA"
                className={`w-full px-4 py-3 rounded-2xl text-sm transition-all ${
                  isEditing
                    ? 'bg-[#0B1120] border border-[#253352] text-[#F8FAFC] focus:border-[#F59E0B] focus:outline-none'
                    : 'bg-[#101012] border border-[#253352]/40 text-[#94A3B8] cursor-not-allowed'
                }`}
              />
            </div>

            {/* 7. Date of Birth */}
            <div className="space-y-1.5">
              <label className="text-xs font-mono font-semibold text-[#F8FAFC] flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-[#F59E0B]" />
                  <span>Date of Birth</span>
                </span>
                <span className="text-[10px] text-[#94A3B8]">Optional</span>
              </label>
              <input
                type="date"
                disabled={!isEditing || isSaving}
                value={dateOfBirth}
                onChange={(e) => setDateOfBirth(e.target.value)}
                className={`w-full px-4 py-3 rounded-2xl text-sm font-mono transition-all ${
                  isEditing
                    ? 'bg-[#0B1120] border border-[#253352] text-[#F8FAFC] focus:border-[#F59E0B] focus:outline-none'
                    : 'bg-[#101012] border border-[#253352]/40 text-[#94A3B8] cursor-not-allowed'
                }`}
              />
            </div>

            {/* 8. Gender */}
            <div className="space-y-1.5">
              <label className="text-xs font-mono font-semibold text-[#F8FAFC] flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#F59E0B]" />
                  <span>Gender</span>
                </span>
                <span className="text-[10px] text-[#94A3B8]">Optional</span>
              </label>
              <select
                disabled={!isEditing || isSaving}
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                className={`w-full px-4 py-3 rounded-2xl text-sm transition-all ${
                  isEditing
                    ? 'bg-[#0B1120] border border-[#253352] text-[#F8FAFC] focus:border-[#F59E0B] focus:outline-none'
                    : 'bg-[#101012] border border-[#253352]/40 text-[#94A3B8] cursor-not-allowed'
                }`}
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Non-binary">Non-binary</option>
                <option value="Prefer not to say">Prefer not to say</option>
                <option value="Other">Other</option>
              </select>
            </div>

            {/* 9. Website */}
            <div className="md:col-span-2 space-y-1.5">
              <label className="text-xs font-mono font-semibold text-[#F8FAFC] flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <Globe className="w-3.5 h-3.5 text-[#F59E0B]" />
                  <span>Personal Website / Portfolio URL</span>
                </span>
                <span className="text-[10px] text-[#94A3B8]">Optional</span>
              </label>
              <input
                type="url"
                disabled={!isEditing || isSaving}
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                placeholder="https://smart-notes-ai-ten.vercel.app"
                className={`w-full px-4 py-3 rounded-2xl text-sm font-mono transition-all ${
                  isEditing
                    ? 'bg-[#0B1120] border border-[#253352] text-[#F8FAFC] focus:border-[#F59E0B] focus:outline-none'
                    : 'bg-[#101012] border border-[#253352]/40 text-[#94A3B8] cursor-not-allowed'
                }`}
              />
            </div>

            {/* 10. Bio / About Me */}
            <div className="md:col-span-2 space-y-1.5">
              <div className="flex items-center justify-between text-xs font-mono font-semibold text-[#F8FAFC]">
                <span className="flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-[#F59E0B]" />
                  <span>Bio / About Me</span>
                </span>
                <span className="text-[10px] text-[#94A3B8]">
                  {bio.length}/500 characters
                </span>
              </div>
              <textarea
                rows={4}
                maxLength={500}
                disabled={!isEditing || isSaving}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Share your background, engineering interests, or what you are synthesizing with your second brain..."
                className={`w-full px-4 py-3 rounded-2xl text-sm leading-relaxed transition-all resize-none ${
                  isEditing
                    ? 'bg-[#0B1120] border border-[#253352] text-[#F8FAFC] focus:border-[#F59E0B] focus:outline-none'
                    : 'bg-[#101012] border border-[#253352]/40 text-[#94A3B8] cursor-not-allowed'
                }`}
              />
            </div>
          </div>

          {/* Form Actions Footer when Editing */}
          {isEditing && (
            <div className="pt-4 border-t border-[#253352] flex flex-col sm:flex-row items-center justify-between gap-3">
              <span className="text-xs text-[#94A3B8] font-mono">
                Changes will persist to database and sync across all views immediately.
              </span>

              <div className="flex items-center gap-2.5 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={handleCancel}
                  disabled={isSaving}
                  className="flex-1 sm:flex-none px-4 py-2.5 rounded-2xl bg-[#0B1120] hover:bg-[#1E293B] border border-[#253352] text-[#F8FAFC] text-xs font-semibold uppercase tracking-wider transition-colors disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="flex-1 sm:flex-none px-5 py-2.5 rounded-2xl bg-[#F59E0B] hover:bg-[#D97706] text-black font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-lg shadow-[#F59E0B]/15 disabled:opacity-50"
                >
                  {isSaving ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Saving Profile...</span>
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4 stroke-[2.5]" />
                      <span>Save Changes</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      </form>

      {/* Security & Data Integrity Card */}
      <div className="p-6 rounded-3xl bg-[#131C31] border border-[#253352] flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#F59E0B]/10 border border-[#F59E0B]/30 flex items-center justify-center text-[#F59E0B]">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="font-bold text-[#F8FAFC] font-display">Data Privacy & Security Guarantee</div>
            <div className="text-[11px] text-[#94A3B8]">
              Your profile is stored locally and securely keyed by your user ID. No secret credentials or API keys are exposed.
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 text-[11px] font-mono text-[#94A3B8]">
          <span>RECORD UPDATED:</span>
          <span className="text-[#F59E0B] font-bold">
            {user.updated_at ? new Date(user.updated_at).toLocaleDateString() : 'Active'}
          </span>
        </div>
      </div>

      {/* Remove Photo Confirmation Modal */}
      {isRemoveConfirmOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="bg-[#131C31] border border-rose-500/30 rounded-3xl w-full max-w-md p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-400">
                  <Trash2 className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold uppercase tracking-tight text-[#F8FAFC]">
                    Remove Profile Photo
                  </h3>
                  <p className="text-[10px] font-mono text-[#94A3B8]">
                    Revert to Default Avatar
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsRemoveConfirmOpen(false)}
                className="text-[#94A3B8] hover:text-white p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-[#94A3B8] leading-relaxed">
              Are you sure you want to remove your profile photo? Your account will revert to the default system avatar.
            </p>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setIsRemoveConfirmOpen(false)}
                className="px-4 py-2 rounded-xl bg-[#0B1120] hover:bg-[#1E293B] text-[#F8FAFC] border border-[#253352] text-xs font-mono font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={executeRemovePhoto}
                disabled={isRemovingPhoto}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold font-mono uppercase tracking-wider flex items-center gap-1.5 shadow-lg shadow-rose-900/20 disabled:opacity-50"
              >
                {isRemovingPhoto ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Removing...</span>
                  </>
                ) : (
                  <>
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Remove Photo</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
