import { Suspense } from 'react';
import BillingPage from '@/components/billing/billing-page';

export default function Page() {
  return (
    <Suspense>
      <BillingPage />
    </Suspense>
  );
}
