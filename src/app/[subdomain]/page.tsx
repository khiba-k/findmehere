import {
  getPublicUserBySubdomain,
  getPublicAvailability,
  getPublicServices,
} from '@/lib/firebase/public.services';
import type { Template } from '@/types/user.types';
import BuffayTemplate from '@/components/templates/buffay-template';
import GellerTemplate from '@/components/templates/geller-template';
import GreenTemplate from '@/components/templates/green-template';
import NotFoundPage from '@/components/public/not-found-page';

const TEMPLATE_COMPONENTS: Record<Template, typeof BuffayTemplate> = {
  buffay: BuffayTemplate,
  geller: GellerTemplate,
  green: GreenTemplate,
};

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

  const PageTemplate = TEMPLATE_COMPONENTS[safeUser.template as Template] ?? BuffayTemplate;

  return <PageTemplate user={safeUser} availability={safeAvailability} services={safeServices} />;
}
