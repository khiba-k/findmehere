'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Users } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { getClientsByOwner } from '@/lib/firebase/clients.services';
import type { Client } from '@/types/client.types';
import PageHeader from '@/components/layout/page-header';
import ClientCard from './client-card';

export default function ClientsPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!authLoading && !user) router.replace('/auth');
  }, [authLoading, user, router]);

  if (authLoading || !user) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <span className="w-5 h-5 border-2 border-[#FF0064] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return <ClientsView uid={user.uid} />;
}

function ClientsView({ uid }: { uid: string }) {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    getClientsByOwner(uid)
      .then(data => {
        const sorted = [...data].sort((a, b) => a.name.localeCompare(b.name));
        setClients(sorted);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [uid]);

  const q = search.trim().toLowerCase();
  const visible = q
    ? clients.filter(c => c.name.toLowerCase().includes(q) || c.email.toLowerCase().includes(q))
    : clients;

  return (
    <div className="min-h-screen bg-white">
      <PageHeader
        title="Clients"
        subtitle="People who have booked with you"
      />

      <div className="px-5 py-8 lg:pl-28 max-w-2xl lg:max-w-3xl mx-auto">
        {/* Search + count */}
        <div className="mb-6 flex items-center gap-3">
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by name or email…"
            className="flex-1 px-4 py-2.5 text-[14px] bg-gray-50 border border-gray-100 rounded-2xl text-[#1A1A2E] placeholder:text-[#1A1A2E]/30 focus:outline-none focus:border-[#1A1A2E]/20"
          />
          {!loading && clients.length > 0 && (
            <span className="shrink-0 px-2.5 py-1 bg-[#E0F2FE] text-[#1A1A2E]/60 rounded-full text-[11px] font-bold">
              {clients.length}
            </span>
          )}
        </div>

        {/* Loading */}
        {loading && (
          <div className="flex items-center justify-center py-20">
            <div className="w-6 h-6 border-2 border-[#1A1A2E]/15 border-t-[#FF0064] rounded-full animate-spin" />
          </div>
        )}

        {/* Empty — no clients at all */}
        {!loading && clients.length === 0 && (
          <div className="flex flex-col items-center py-16 text-center">
            <div className="w-14 h-14 rounded-2xl bg-[#E0F2FE] flex items-center justify-center mb-4">
              <Users className="w-6 h-6 text-[#FF0064]" strokeWidth={2.5} />
            </div>
            <p className="font-clash font-bold text-[17px] text-[#1A1A2E] mb-1">No clients yet</p>
            <p className="text-[12px] text-[#1A1A2E]/35 max-w-[220px]">
              Confirmed appointments will appear here.
            </p>
          </div>
        )}

        {/* Empty — search no match */}
        {!loading && clients.length > 0 && visible.length === 0 && (
          <p className="text-[13px] text-[#1A1A2E]/40 text-center py-10">No clients match that search.</p>
        )}

        {/* Client cards */}
        {!loading && visible.length > 0 && (
          <div className="flex flex-col gap-3">
            {visible.map(client => (
              <ClientCard key={client.clientId} client={client} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
