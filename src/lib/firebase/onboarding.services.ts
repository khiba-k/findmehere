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
      isActive: true,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}
