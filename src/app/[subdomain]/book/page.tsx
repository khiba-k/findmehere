import {
  getPublicUserBySubdomain,
  getPublicServices,
  getPublicAvailability,
} from '@/lib/firebase/public.services';
import BookPage from '@/components/book/book-page';
import NotFoundPage from '@/components/public/not-found-page';

export default async function Page({
  params,
}: {
  params: Promise<{ subdomain: string }>;
}) {
  const { subdomain } = await params;

  const user = await getPublicUserBySubdomain(subdomain);

  if (!user || !user.isActive) {
    return <NotFoundPage />;
  }

  const [services, availability] = await Promise.all([
    getPublicServices(user.uid),
    getPublicAvailability(user.uid),
  ]);

  // Strip Firestore-specific class instances (e.g. Timestamp) so this data
  // can safely cross the server/client component boundary as plain objects.
  const safeUser = JSON.parse(JSON.stringify(user));
  const safeAvailability = JSON.parse(JSON.stringify(availability));
  const safeServices = JSON.parse(JSON.stringify(services));

  return <BookPage user={safeUser} availability={safeAvailability} services={safeServices} />;
}
