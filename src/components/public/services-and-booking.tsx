'use client';

import { useState } from 'react';
import type { User } from '@/types/user.types';
import type { Availability } from '@/types/availability.types';
import type { Service } from '@/types/service.types';
import EmbeddedBookingSection from '@/components/book/embedded-booking-section';
import ServicesSection from './services-section';

interface Props {
  user: User;
  availability: Availability | null;
  services: Service[];
  isPreview?: boolean;
}

// Bridges the Services section and the booking section below it — clicking
// "Book Now" on a service pre-selects it in the booking flow and scrolls
// down to it, instead of making the visitor pick the service again.
export default function ServicesAndBooking({ user, availability, services, isPreview = false }: Props) {
  const [selectedService, setSelectedService] = useState<Service | null>(null);

  function handleSelectService(service: Service) {
    setSelectedService(service);
    document.getElementById('book')?.scrollIntoView({ behavior: 'smooth' });
  }

  return (
    <>
      <ServicesSection services={services} isPreview={isPreview} onSelectService={handleSelectService} />
      <EmbeddedBookingSection
        user={user}
        availability={availability}
        services={services}
        initialService={selectedService}
        isPreview={isPreview}
      />
    </>
  );
}
