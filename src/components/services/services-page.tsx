'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { X } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import {
  addService,
  getServicesByOwner,
  updateService,
  deleteService,
} from '@/lib/firebase/services.services';
import type { Service, ServiceFormData } from '@/types/service.types';
import ServiceCard from './service-card';
import ServiceForm from './service-form';

export default function ServicesPage() {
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

  return <ServicesEditor uid={user.uid} />;
}

function ServicesEditor({ uid }: { uid: string }) {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingService, setEditingService] = useState<Service | null>(null);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    getServicesByOwner(uid)
      .then(data => {
        const sorted = [...data].sort((a, b) => {
          const ta = a.createdAt?.toMillis() ?? 0;
          const tb = b.createdAt?.toMillis() ?? 0;
          return ta - tb;
        });
        setServices(sorted);
      })
      .finally(() => setLoading(false));
  }, [uid]);

  function openAdd() {
    setEditingService(null);
    setModalOpen(true);
  }

  function openEdit(service: Service) {
    setEditingService(service);
    setModalOpen(true);
  }

  function closeModal() {
    setModalOpen(false);
    setEditingService(null);
  }

  async function handleSave(data: ServiceFormData) {
    setSaving(true);
    try {
      if (editingService) {
        await updateService(editingService.serviceId, data);
        setServices(prev =>
          prev.map(s =>
            s.serviceId === editingService.serviceId ? { ...s, ...data } : s
          )
        );
      } else {
        const newService = await addService(uid, data);
        setServices(prev => [...prev, newService]);
      }
      closeModal();
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(serviceId: string) {
    setDeletingId(serviceId);
    try {
      await deleteService(serviceId);
      setServices(prev => prev.filter(s => s.serviceId !== serviceId));
    } finally {
      setDeletingId(null);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <span className="w-5 h-5 border-2 border-[#FF0064] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="px-5 pt-8 pb-5 border-b border-gray-100">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-[26px] font-bold text-[#1A1A2E]">Services</h1>
            <p className="text-[13px] text-gray-400 mt-1">
              What do you offer, and at what price?
            </p>
          </div>
          <button
            type="button"
            onClick={openAdd}
            className="px-4 py-2.5 bg-[#1A1A2E] text-white text-[13px] font-medium rounded-xl hover:bg-[#2a2a3e] transition-colors"
          >
            + Add service
          </button>
        </div>
      </header>

      {/* Services list */}
      <main className="px-5 py-6 max-w-2xl mx-auto">
        {services.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-14 h-14 rounded-2xl bg-[#E0F2FE] flex items-center justify-center mb-4">
              <svg
                className="w-6 h-6 text-[#1A1A2E]/40"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={1.5}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M20.25 14.15v4.25c0 1.094-.787 2.036-1.872 2.18-2.087.277-4.216.42-6.378.42s-4.291-.143-6.378-.42c-1.085-.144-1.872-1.086-1.872-2.18v-4.25m16.5 0a2.18 2.18 0 00.75-1.661V8.706c0-1.081-.768-2.015-1.837-2.175a48.114 48.114 0 00-3.413-.387m4.5 8.006c-.194.165-.42.295-.673.38A23.978 23.978 0 0112 15.75c-2.648 0-5.195-.429-7.577-1.22a2.016 2.016 0 01-.673-.38m0 0A2.18 2.18 0 013 12.489V8.706c0-1.081.768-2.015 1.837-2.175a48.111 48.111 0 013.413-.387m7.5 0V5.25A2.25 2.25 0 0013.5 3h-3a2.25 2.25 0 00-2.25 2.25v.894m7.5 0a48.667 48.667 0 00-7.5 0"
                />
              </svg>
            </div>
            <p className="text-[15px] font-semibold text-[#1A1A2E] mb-1">No services yet</p>
            <p className="text-[13px] text-gray-400 mb-5">
              Add your first service to let clients know what you offer.
            </p>
            <button
              type="button"
              onClick={openAdd}
              className="px-5 py-2.5 bg-[#1A1A2E] text-white text-[13px] font-medium rounded-xl hover:bg-[#2a2a3e] transition-colors"
            >
              + Add service
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {services.map(service => (
              <ServiceCard
                key={service.serviceId}
                service={service}
                onEdit={() => openEdit(service)}
                onDelete={() => handleDelete(service.serviceId)}
                deleting={deletingId === service.serviceId}
              />
            ))}
          </div>
        )}
      </main>

      {/* Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-[60] bg-[#1A1A2E]/30 flex items-center justify-center px-5"
          onClick={closeModal}
        >
          <div
            className="bg-white rounded-3xl w-full max-w-md shadow-2xl max-h-[90vh] overflow-y-auto"
            onClick={e => e.stopPropagation()}
          >
            {/* Modal header */}
            <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b border-gray-100">
              <h2 className="text-[17px] font-semibold text-[#1A1A2E]">
                {editingService ? 'Edit service' : 'Add service'}
              </h2>
              <button
                type="button"
                onClick={closeModal}
                className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-400 hover:bg-gray-200 hover:text-[#1A1A2E] transition-colors"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal body */}
            <div className="px-6 py-5">
              <ServiceForm
                key={editingService?.serviceId ?? 'new'}
                initial={editingService}
                saving={saving}
                onSave={handleSave}
                onCancel={closeModal}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
