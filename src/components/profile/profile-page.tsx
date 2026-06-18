'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { getUserById } from '@/lib/firebase/users.services';
import type { User } from '@/types/user.types';
import ProfileForm from './profile-form';

function Spinner() {
  return (
    <div className="min-h-screen bg-white flex items-center justify-center">
      <span className="w-5 h-5 border-2 border-[#FF0064] border-t-transparent rounded-full animate-spin" />
    </div>
  );
}

export default function ProfilePage() {
  const { user: authUser, loading: authLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!authLoading && !authUser) router.replace('/auth');
  }, [authLoading, authUser, router]);

  if (authLoading || !authUser) return <Spinner />;
  return <ProfileLoader uid={authUser.uid} />;
}

function ProfileLoader({ uid }: { uid: string }) {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    getUserById(uid)
      .then(setUser)
      .finally(() => setLoading(false));
  }, [uid]);

  if (loading) return <Spinner />;

  if (!user) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <p className="text-[14px] text-[#1A1A2E]/40">Unable to load your profile.</p>
      </div>
    );
  }

  return <ProfileForm uid={uid} user={user} />;
}
