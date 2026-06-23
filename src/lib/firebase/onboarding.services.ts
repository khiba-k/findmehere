import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from './config';
import type { OnboardingData } from '@/types/onboarding.types';
import { uploadProfilePicture } from './storage.services';

export async function saveOnboardingData(uid: string, data: OnboardingData): Promise<void> {
  const { profilePictureFile, ...rest } = data;

  let profilePicture = rest.profilePicture;
  if (profilePictureFile) {
    profilePicture = await uploadProfilePicture(uid, profilePictureFile);
  }

  await setDoc(
    doc(db, 'users', uid),
    {
      ...rest,
      profilePicture,
      companyName: rest.companyName ?? null,
      phone: rest.phone ?? null,
      profession: rest.profession ?? null,
      address: rest.address ?? null,
      lat: rest.lat ?? null,
      lng: rest.lng ?? null,
      socialLinks: {
        instagram: rest.socialLinks?.instagram ?? null,
        linkedin: rest.socialLinks?.linkedin ?? null,
        twitter: rest.socialLinks?.twitter ?? null,
        facebook: rest.socialLinks?.facebook ?? null,
        tiktok: rest.socialLinks?.tiktok ?? null,
      },
      isActive: true,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}
