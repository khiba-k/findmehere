import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { storage } from './config';

export async function uploadProfilePicture(uid: string, file: File): Promise<string> {
  const fileRef = ref(storage, `profile/${uid}/${file.name}`);
  const snapshot = await uploadBytes(fileRef, file);
  return getDownloadURL(snapshot.ref);
}
