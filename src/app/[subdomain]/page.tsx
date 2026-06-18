import {
  getPublicUserBySubdomain,
  getPublicAvailability,
  getPublicServices,
} from '@/lib/firebase/public.services';
import HeroPage from '@/components/public/hero-page';
import NotFoundPage from '@/components/public/not-found-page';

export default async function SubdomainPage({
  params,
}: {
  params: Promise<{ subdomain: string }>;
}) {
  const { subdomain } = await params;

  const user = await getPublicUserBySubdomain(subdomain);

  if (!user || !user.isActive) {
    return <NotFoundPage />;
  }

  const [availability, services] = await Promise.all([
    getPublicAvailability(user.uid),
    getPublicServices(user.uid),
  ]);

  // Strip Firestore-specific class instances (e.g. Timestamp) so this data
  // can safely cross the server/client component boundary as plain objects.
  const safeUser = JSON.parse(JSON.stringify(user));
  const safeAvailability = JSON.parse(JSON.stringify(availability));
  const safeServices = JSON.parse(JSON.stringify(services));

  return <HeroPage user={safeUser} availability={safeAvailability} services={safeServices} />;
}
