'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { getUserById } from '@/lib/firebase/users.services';
import { getAvailabilityByUid } from '@/lib/firebase/availability.services';
import { getServicesByOwner } from '@/lib/firebase/services.services';
import type { User } from '@/types/user.types';
import type { Availability } from '@/types/availability.types';
import type { Service } from '@/types/service.types';
import TemplateSwitcher from './template-switcher';
import PreviewBanner from './preview-banner';

function Spinner() {
  return (
    <div className="min-h-screen bg-white flex items-center justify-center">
      <span className="w-5 h-5 border-2 border-[#FF0064] border-t-transparent rounded-full animate-spin" />
    </div>
  );
}

export default function PreviewPage() {
  const { user: authUser, loading: authLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!authLoading && !authUser) router.replace('/auth');
  }, [authLoading, authUser, router]);

  if (authLoading || !authUser) return <Spinner />;
  return <PreviewLoader uid={authUser.uid} />;
}

function PreviewLoader({ uid }: { uid: string }) {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [availability, setAvailability] = useState<Availability | null>(null);
  const [services, setServices] = useState<Service[]>([]);

  useEffect(() => {
    Promise.all([
      getUserById(uid),
      getAvailabilityByUid(uid),
      getServicesByOwner(uid),
    ])
      .then(([userResult, availabilityResult, servicesResult]) => {
        setUser(userResult);
        setAvailability(availabilityResult);
        setServices(servicesResult);
      })
      .finally(() => setLoading(false));
  }, [uid]);

  if (loading) return <Spinner />;

  if (!user) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <p className="text-[14px] text-[#1A1A2E]/40">Unable to load your preview.</p>
      </div>
    );
  }

  const hasEnabledDay = Object.values(availability?.days ?? {}).some(d => d?.enabled === true);

  const checks = {
    profile: !!(user.displayName?.trim() && user.bio?.trim()),
    availability: hasEnabledDay,
    services: services.length > 0,
  };

  return (
    <div>
      <PreviewBanner
        uid={uid}
        subdomain={user.subdomain}
        checks={checks}
        alreadyPublished={user.isActive}
      />
      <TemplateSwitcher user={user} availability={availability} services={services} />
    </div>
  );
}
