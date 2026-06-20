'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import { Lock, Check, Copy } from 'lucide-react';
import { updateUser } from '@/lib/firebase/users.services';
import { uploadProfilePicture } from '@/lib/firebase/storage.services';
import type { User, SocialLinks } from '@/types/user.types';
import PageHeader from '@/components/layout/page-header';
import AvatarUpload from './avatar-upload';
import SocialLinksFormComponent from './social-links-form';
import type { LocationValue } from './location-form';

// Google Maps loader touches `window` at import time — must never run during SSR.
const LocationForm = dynamic(() => import('./location-form'), { ssr: false });

interface Props {
  uid: string;
  user: User;
}

function getInitialName(user: User): string {
  return user.isCompany ? (user.companyName?.trim() || user.displayName) : (user.displayName ?? '');
}

function getInitialLocation(user: User): LocationValue {
  return {
    address: user.address,
    lat: user.lat,
    lng: user.lng,
    showLocation: user.showLocation ?? false,
  };
}

export default function ProfileForm({ uid, user }: Props) {
  const [isCompany, setIsCompany] = useState(user.isCompany);
  const [name, setName] = useState(getInitialName(user));
  const [bio, setBio] = useState(user.bio ?? '');
  const [profilePictureUrl, setProfilePictureUrl] = useState(user.profilePicture ?? '');
  const [profilePictureFile, setProfilePictureFile] = useState<File | null>(null);
  const [socialLinks, setSocialLinks] = useState<SocialLinks>(user.socialLinks ?? {});
  const [location, setLocation] = useState<LocationValue>(getInitialLocation(user));

  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [subdomainCopied, setSubdomainCopied] = useState(false);

  const isDirty =
    isCompany !== user.isCompany ||
    name !== getInitialName(user) ||
    bio !== (user.bio ?? '') ||
    profilePictureFile !== null ||
    JSON.stringify(socialLinks) !== JSON.stringify(user.socialLinks ?? {}) ||
    JSON.stringify(location) !== JSON.stringify(getInitialLocation(user));

  async function handleSave() {
    setError('');
    setSuccess(false);

    const nameValue = name.trim();
    if (!nameValue) {
      setError(isCompany ? 'Please enter your company name.' : 'Please enter your full name.');
      return;
    }
    if (!bio.trim()) {
      setError('Please add a short bio.');
      return;
    }

    setSaving(true);
    try {
      let profilePicture = profilePictureUrl;
      if (profilePictureFile) {
        profilePicture = await uploadProfilePicture(uid, profilePictureFile);
      }

      const payload = {
        displayName: nameValue,
        isCompany,
        companyName: isCompany ? nameValue : null,
        bio: bio.trim(),
        profilePicture: profilePicture || null,
        socialLinks: {
          instagram: socialLinks.instagram?.trim() || null,
          linkedin: socialLinks.linkedin?.trim() || null,
          twitter: socialLinks.twitter?.trim() || null,
          facebook: socialLinks.facebook?.trim() || null,
          tiktok: socialLinks.tiktok?.trim() || null,
        },
        address: location.address || null,
        lat: location.lat ?? null,
        lng: location.lng ?? null,
        showLocation: !!location.address && location.showLocation,
      };

      await updateUser(uid, payload as unknown as Partial<User>);

      setProfilePictureUrl(profilePicture);
      setProfilePictureFile(null);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch {
      setError('Failed to save changes. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  function handleDiscard() {
    setIsCompany(user.isCompany);
    setName(getInitialName(user));
    setBio(user.bio ?? '');
    setProfilePictureUrl(user.profilePicture ?? '');
    setProfilePictureFile(null);
    setSocialLinks(user.socialLinks ?? {});
    setLocation(getInitialLocation(user));
    setError('');
    setSuccess(false);
  }

  function handleCopySubdomain() {
    navigator.clipboard.writeText(`${user.subdomain}.findmehere.co.za`).then(() => {
      setSubdomainCopied(true);
      setTimeout(() => setSubdomainCopied(false), 2000);
    });
  }

  return (
    <div className="min-h-screen bg-white">
      <PageHeader
        title="Profile"
        subtitle="This is the information people see on your public page"
      />

      <div className="px-5 py-8 lg:pl-28 max-w-lg lg:max-w-4xl mx-auto">
        <div className="flex flex-col gap-7 lg:grid lg:grid-cols-2 lg:gap-x-10 lg:gap-y-0">
          {/* ── Left column: identity ─────────────────────────────────── */}
          <div className="flex flex-col gap-7">
            {/* 1. Profile picture / Logo */}
            <AvatarUpload
              isCompany={isCompany}
              currentUrl={profilePictureUrl}
              file={profilePictureFile}
              onFileChange={setProfilePictureFile}
            />

            {/* 2. Name */}
            <div>
              <div className="flex gap-2 mb-3">
                {(['Individual', 'Company'] as const).map(type => {
                  const active = (type === 'Company') === isCompany;
                  return (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setIsCompany(type === 'Company')}
                      className={`px-5 py-2 rounded-full text-[13px] font-medium border transition-colors ${
                        active
                          ? 'bg-[#E0F2FE] border-[#E0F2FE] text-[#1A1A2E]'
                          : 'bg-white border-gray-200 text-gray-400 hover:border-gray-300'
                      }`}
                    >
                      {type}
                    </button>
                  );
                })}
              </div>

              <div>
                <label className="block text-[13px] font-medium text-[#1A1A2E] mb-1.5">
                  {isCompany ? 'Company name' : 'Full name'}
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder={isCompany ? 'e.g. Dlamini & Associates' : 'e.g. Dr Thabo Mokoena'}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 text-[14px] text-[#1A1A2E] placeholder-gray-300 focus:outline-none focus:border-[#1A1A2E] transition-colors"
                />
              </div>
            </div>

            {/* 3. Bio */}
            <div>
              <label className="block text-[13px] font-medium text-[#1A1A2E] mb-1.5">Bio</label>
              <textarea
                value={bio}
                onChange={e => setBio(e.target.value.slice(0, 200))}
                placeholder="e.g. Clinical psychologist specialising in anxiety and trauma. Based in Sandton."
                rows={4}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 text-[14px] text-[#1A1A2E] placeholder-gray-300 focus:outline-none focus:border-[#1A1A2E] transition-colors resize-none"
              />
            </div>

            {/* 4. Location */}
            <LocationForm value={location} onChange={setLocation} />
          </div>

          {/* ── Right column: discovery ───────────────────────────────── */}
          <div className="flex flex-col gap-7">
            {/* 5. Subdomain — read only */}
            <div>
              <label className="block text-[13px] font-medium text-[#1A1A2E] mb-1.5">
                Your subdomain
              </label>
              <div className="flex items-center gap-2.5 px-4 py-3 rounded-xl bg-gray-50 border border-gray-100">
                <Lock className="w-4 h-4 text-gray-300 shrink-0" />
                <span className="text-[14px] font-medium flex-1 truncate">
                  <span className="text-[#FF0064]">{user.subdomain}</span>
                  <span className="text-[#1A1A2E]">.findmehere.co.za</span>
                </span>
                <button
                  type="button"
                  onClick={handleCopySubdomain}
                  className="text-gray-400 hover:text-[#FF0064] transition-colors shrink-0"
                  aria-label="Copy subdomain URL"
                >
                  {subdomainCopied ? (
                    <Check className="w-4 h-4 text-green-500" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </button>
              </div>
              <p className="mt-1.5 text-[11px] text-gray-400">
                Need to change your subdomain? Contact us at{' '}
                <a
                  href="mailto:info@findmehere.co.za"
                  className="underline hover:text-[#FF0064] transition-colors"
                >
                  info@findmehere.co.za
                </a>
              </p>
            </div>

            {/* 6. Social links */}
            <div>
              <label className="block text-[13px] font-medium text-[#1A1A2E] mb-3">Social links</label>
              <SocialLinksFormComponent value={socialLinks} onChange={setSocialLinks} />
            </div>

            {/* Feedback */}
            {error && <p className="text-[12px] text-[#FF0064]">{error}</p>}
            {success && (
              <p className="flex items-center gap-1.5 text-[12px] text-green-600 font-medium">
                <Check className="w-3.5 h-3.5" />
                Profile saved successfully
              </p>
            )}

            {/* 7. Save / Discard */}
            <div className="flex gap-3">
              <button
                type="button"
                onClick={handleSave}
                disabled={saving || !isDirty}
                className="flex-1 py-3.5 rounded-xl bg-[#FF0064] text-white text-[14px] font-semibold hover:opacity-90 transition-opacity disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {saving && <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />}
                {saving ? 'Saving…' : 'Save changes'}
              </button>
              <button
                type="button"
                onClick={handleDiscard}
                disabled={saving || !isDirty}
                className="px-5 py-3.5 rounded-xl border border-gray-200 text-gray-400 text-[14px] font-medium hover:border-gray-300 hover:text-[#1A1A2E] transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
              >
                Discard
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
