import React, { useState, useEffect } from 'react';
import api from '../lib/axios';
import { Check, Sparkles } from '../components/Icons';

export default function Settings() {
  const [profile, setProfile] = useState({
    name: '',
    email: '',
    profileImage: ''
  });

  const [passwordState, setPasswordState] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const [socialLinks, setSocialLinks] = useState({
    instagram: '',
    pinterest: '',
    facebook: '',
    youtube: ''
  });

  const [loadingProfile, setLoadingProfile] = useState(true);
  const [loadingLinks, setLoadingLinks] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savedProfile, setSavedProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [savedPassword, setSavedPassword] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const [savingLinks, setSavingLinks] = useState(false);
  const [savedLinks, setSavedLinks] = useState(false);

  // Load admin profile on mount
  useEffect(() => {
    api.get('/auth/me').then(r => r.data)
      .then(data => {
        setProfile({
          name: data.name || '',
          email: data.email || '',
          profileImage: data.profileImage || ''
        });
      })
      .catch(err => console.error(err))
      .finally(() => setLoadingProfile(false));
  }, []);

  // Load social links from settings on mount
  useEffect(() => {
    api.get('/settings').then(r => r.data)
      .then(data => {
        setSocialLinks({
          instagram: data.socialLinks?.instagram || '',
          pinterest: data.socialLinks?.pinterest || '',
          facebook: data.socialLinks?.facebook || '',
          youtube: data.socialLinks?.youtube || ''
        });
      })
      .catch(err => console.error(err))
      .finally(() => setLoadingLinks(false));
  }, []);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    setSavedProfile(false);
    try {
      const updated = await api.put('/auth/me', {
        name: profile.name,
        email: profile.email,
        profileImage: profile.profileImage
      }).then(r => r.data);
      setProfile({
        name: updated.name || profile.name,
        email: updated.email || profile.email,
        profileImage: updated.profileImage || profile.profileImage
      });
      setSavedProfile(true);
      setTimeout(() => setSavedProfile(false), 3000);
    } catch (err) {
      console.error(err);
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordSave = async (e) => {
    e.preventDefault();
    setPasswordError('');

    if (passwordState.newPassword !== passwordState.confirmPassword) {
      setPasswordError('New password and confirmation do not match.');
      return;
    }
    if (passwordState.newPassword.length < 6) {
      setPasswordError('New password must be at least 6 characters long.');
      return;
    }

    setSavingPassword(true);
    try {
      await api.put('/auth/change-password', {
        currentPassword: passwordState.currentPassword,
        newPassword: passwordState.newPassword
      });
      setSavedPassword(true);
      setPasswordState({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setTimeout(() => setSavedPassword(false), 3000);
    } catch (err) {
      setPasswordError(err.response?.data?.message || 'Failed to update password.');
    } finally {
      setSavingPassword(false);
    }
  };

  const handleLinksSave = async (e) => {
    e.preventDefault();
    setSavingLinks(true);
    setSavedLinks(false);
    try {
      await api.put('/settings', { socialLinks }).then(r => r.data);
      setSavedLinks(true);
      setTimeout(() => setSavedLinks(false), 3000);
    } catch (err) {
      console.error(err);
    } finally {
      setSavingLinks(false);
    }
  };

  return (
    <div className="max-w-4xl flex flex-col gap-10 font-sans text-xs">
      {/* Profile Details Edit Card */}
      <div className="glass-card p-8 flex flex-col gap-6">
        <h3 className="font-serif text-lg text-soft-gold border-b border-gray-200/60 dark:border-warm-white/10 pb-3 flex items-center gap-2 font-semibold">
          <Sparkles className="w-4 h-4" />
          Update Profile Information
        </h3>

        {savedProfile && (
          <div className="px-4 py-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-500/20 text-emerald-700 dark:text-emerald-400 text-center font-medium flex items-center justify-center gap-2">
            <Check className="w-4 h-4" />
            Profile metadata updated successfully.
          </div>
        )}

        {loadingProfile ? (
          <div className="flex items-center justify-center py-8">
            <div className="w-8 h-8 border-2 border-soft-gold border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <form onSubmit={handleProfileSave} className="flex flex-col gap-5">
            <div className="flex flex-col sm:flex-row items-center gap-6">
              {profile.profileImage && (
                <img
                  src={profile.profileImage}
                  alt="Profile avatar preview"
                  className="w-16 h-16 rounded-full object-cover border border-gray-200 dark:border-warm-white/15 shadow-sm"
                />
              )}
              <div className="flex flex-col gap-1.5 w-full">
                <label className="text-[10px] uppercase tracking-wider text-stone-grey font-semibold">Avatar Image URL</label>
                <input
                  type="text"
                  value={profile.profileImage}
                  onChange={(e) => setProfile({ ...profile, profileImage: e.target.value })}
                  className="w-full bg-white dark:bg-matte-black border border-gray-200 dark:border-warm-white/10 rounded-xl px-4 py-2.5 text-xs text-charcoal dark:text-warm-white focus:outline-none focus:border-soft-gold/40 transition-colors duration-300"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] uppercase tracking-wider text-stone-grey font-semibold">Corporate Name</label>
                <input
                  type="text"
                  required
                  value={profile.name}
                  onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                  className="w-full bg-white dark:bg-matte-black border border-gray-200 dark:border-warm-white/10 rounded-xl px-4 py-2.5 text-xs text-charcoal dark:text-warm-white focus:outline-none focus:border-soft-gold/40 transition-colors duration-300"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] uppercase tracking-wider text-stone-grey font-semibold">Email Address</label>
                <input
                  type="email"
                  required
                  value={profile.email}
                  onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                  className="w-full bg-white dark:bg-matte-black border border-gray-200 dark:border-warm-white/10 rounded-xl px-4 py-2.5 text-xs text-charcoal dark:text-warm-white focus:outline-none focus:border-soft-gold/40 transition-colors duration-300"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={savingProfile}
              className="px-5 py-3 bg-soft-gold hover:bg-soft-gold-hover disabled:bg-stone-grey text-matte-black rounded-xl font-bold self-end uppercase tracking-widest text-[10px] shadow-[0_4px_12px_rgba(212,175,55,0.2)] transition-all"
            >
              {savingProfile ? 'Saving...' : 'Save Profile'}
            </button>
          </form>
        )}
      </div>

      {/* Security credentials Card */}
      <div className="glass-card p-8 flex flex-col gap-6">
        <h3 className="font-serif text-lg text-soft-gold border-b border-gray-200/60 dark:border-warm-white/10 pb-3 font-semibold">Update Account Password</h3>

        {savedPassword && (
          <div className="px-4 py-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-500/20 text-emerald-700 dark:text-emerald-400 text-center font-medium flex items-center justify-center gap-2">
            <Check className="w-4 h-4" />
            Account password updated successfully.
          </div>
        )}

        {passwordError && (
          <div className="px-4 py-2.5 rounded-xl bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-500/20 text-red-600 dark:text-red-400 text-center font-medium">
            {passwordError}
          </div>
        )}

        <form onSubmit={handlePasswordSave} className="flex flex-col gap-5">
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] uppercase tracking-wider text-stone-grey font-semibold">Current Password</label>
            <input
              type="password"
              required
              value={passwordState.currentPassword}
              onChange={(e) => setPasswordState({ ...passwordState, currentPassword: e.target.value })}
              className="w-full bg-white dark:bg-matte-black border border-gray-200 dark:border-warm-white/10 rounded-xl px-4 py-2.5 text-xs text-charcoal dark:text-warm-white focus:outline-none focus:border-soft-gold/40 transition-colors duration-300"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] uppercase tracking-wider text-stone-grey font-semibold">New Password</label>
              <input
                type="password"
                required
                value={passwordState.newPassword}
                onChange={(e) => setPasswordState({ ...passwordState, newPassword: e.target.value })}
                className="w-full bg-white dark:bg-matte-black border border-gray-200 dark:border-warm-white/10 rounded-xl px-4 py-2.5 text-xs text-charcoal dark:text-warm-white focus:outline-none focus:border-soft-gold/40 transition-colors duration-300"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] uppercase tracking-wider text-stone-grey font-semibold">Confirm New Password</label>
              <input
                type="password"
                required
                value={passwordState.confirmPassword}
                onChange={(e) => setPasswordState({ ...passwordState, confirmPassword: e.target.value })}
                className="w-full bg-white dark:bg-matte-black border border-gray-200 dark:border-warm-white/10 rounded-xl px-4 py-2.5 text-xs text-charcoal dark:text-warm-white focus:outline-none focus:border-soft-gold/40 transition-colors duration-300"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={savingPassword}
            className="px-5 py-3 bg-soft-gold hover:bg-soft-gold-hover disabled:bg-stone-grey text-matte-black rounded-xl font-bold self-end uppercase tracking-widest text-[10px] shadow-[0_4px_12px_rgba(212,175,55,0.2)] transition-all"
          >
            {savingPassword ? 'Changing...' : 'Change Password'}
          </button>
        </form>
      </div>

      {/* Social links editor Card */}
      <div className="glass-card p-8 flex flex-col gap-6">
        <h3 className="font-serif text-lg text-soft-gold border-b border-gray-200/60 dark:border-warm-white/10 pb-3 font-semibold">Social Networks Curation</h3>

        {savedLinks && (
          <div className="px-4 py-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-500/20 text-emerald-700 dark:text-emerald-400 text-center font-medium flex items-center justify-center gap-2">
            <Check className="w-4 h-4" />
            Social links updated successfully.
          </div>
        )}

        {loadingLinks ? (
          <div className="flex items-center justify-center py-8">
            <div className="w-8 h-8 border-2 border-soft-gold border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <form onSubmit={handleLinksSave} className="flex flex-col gap-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] uppercase tracking-wider text-stone-grey font-semibold">Instagram Profile</label>
                <input
                  type="text"
                  value={socialLinks.instagram}
                  onChange={(e) => setSocialLinks({ ...socialLinks, instagram: e.target.value })}
                  placeholder="https://instagram.com/mminterior"
                  className="w-full bg-white dark:bg-matte-black border border-gray-200 dark:border-warm-white/10 rounded-xl px-4 py-2.5 text-xs text-charcoal dark:text-warm-white focus:outline-none focus:border-soft-gold/40 transition-colors duration-300"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] uppercase tracking-wider text-stone-grey font-semibold">Pinterest Profile</label>
                <input
                  type="text"
                  value={socialLinks.pinterest}
                  onChange={(e) => setSocialLinks({ ...socialLinks, pinterest: e.target.value })}
                  placeholder="https://pinterest.com/mminterior"
                  className="w-full bg-white dark:bg-matte-black border border-gray-200 dark:border-warm-white/10 rounded-xl px-4 py-2.5 text-xs text-charcoal dark:text-warm-white focus:outline-none focus:border-soft-gold/40 transition-colors duration-300"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] uppercase tracking-wider text-stone-grey font-semibold">Facebook Page</label>
                <input
                  type="text"
                  value={socialLinks.facebook}
                  onChange={(e) => setSocialLinks({ ...socialLinks, facebook: e.target.value })}
                  placeholder="https://facebook.com/mminterior"
                  className="w-full bg-white dark:bg-matte-black border border-gray-200 dark:border-warm-white/10 rounded-xl px-4 py-2.5 text-xs text-charcoal dark:text-warm-white focus:outline-none focus:border-soft-gold/40 transition-colors duration-300"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] uppercase tracking-wider text-stone-grey font-semibold">YouTube Channel</label>
                <input
                  type="text"
                  value={socialLinks.youtube}
                  onChange={(e) => setSocialLinks({ ...socialLinks, youtube: e.target.value })}
                  placeholder="https://youtube.com/@mminterior"
                  className="w-full bg-white dark:bg-matte-black border border-gray-200 dark:border-warm-white/10 rounded-xl px-4 py-2.5 text-xs text-charcoal dark:text-warm-white focus:outline-none focus:border-soft-gold/40 transition-colors duration-300"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={savingLinks}
              className="px-5 py-3 bg-soft-gold hover:bg-soft-gold-hover disabled:bg-stone-grey text-matte-black rounded-xl font-bold self-end uppercase tracking-widest text-[10px] shadow-[0_4px_12px_rgba(212,175,55,0.2)] transition-all"
            >
              {savingLinks ? 'Saving...' : 'Save Social Links'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
