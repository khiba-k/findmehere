'use client';

import { useEffect, useRef, useState } from 'react';
import { importLibrary, setOptions } from '@googlemaps/js-api-loader';
import type { StepProps } from '@/types/onboarding.types';

interface SelectedLocation {
  address: string;
  lat: number;
  lng: number;
}

export default function StepLocation({ data, onNext, onBack, saving }: StepProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const autocompleteRef = useRef<google.maps.places.Autocomplete | null>(null);

  const [location, setLocation] = useState<SelectedLocation | null>(
    data.address && data.lat != null && data.lng != null
      ? { address: data.address, lat: data.lat, lng: data.lng }
      : null
  );
  const [showLocation, setShowLocation] = useState(data.showLocation ?? false);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    setOptions({
      key: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ?? '',
      v: 'weekly',
    });

    importLibrary('places')
      .then((placesLib) => {
        if (!inputRef.current) return;
        const ac = new placesLib.Autocomplete(inputRef.current, {
          fields: ['formatted_address', 'geometry'],
        });
        autocompleteRef.current = ac;
        ac.addListener('place_changed', () => {
          const place = ac.getPlace();
          if (!place.geometry?.location || !place.formatted_address) return;
          setLocation({
            address: place.formatted_address,
            lat: place.geometry.location.lat(),
            lng: place.geometry.location.lng(),
          });
        });
      })
      .catch(() => setLoadError('Could not load location search. Check your API key.'));

    return () => {
      if (autocompleteRef.current) {
        google.maps.event.clearInstanceListeners(autocompleteRef.current);
      }
    };
  }, []);

  function clearLocation() {
    setLocation(null);
    setShowLocation(false);
    if (inputRef.current) inputRef.current.value = '';
  }

  function handleFinish() {
    onNext({
      address: location?.address,
      lat: location?.lat,
      lng: location?.lng,
      showLocation: location ? showLocation : false,
    });
  }

  return (
    <div className="w-full">
      <h2 className="font-clash text-[28px] font-bold text-[#1A1A2E] mb-2">
        Where are you based?
      </h2>
      <p className="text-[14px] text-gray-400 mb-8">
        Optional — helps clients know if you&apos;re nearby.
      </p>

      {/* Search input */}
      <div>
        <label className="block text-[13px] font-medium text-[#1A1A2E] mb-1.5">
          Address or area
        </label>
        <input
          ref={inputRef}
          type="text"
          defaultValue={location?.address ?? ''}
          placeholder="e.g. Sandton, Johannesburg"
          disabled={!!location}
          className="w-full px-4 py-3 rounded-xl border border-gray-200 text-[14px] text-[#1A1A2E] placeholder-gray-300 focus:outline-none focus:border-[#1A1A2E] transition-colors disabled:bg-gray-50 disabled:text-gray-400"
        />
        {loadError && (
          <p className="mt-1.5 text-[12px] text-[#FF0064]">{loadError}</p>
        )}
      </div>

      {/* Selected location chip */}
      {location && (
        <div className="mt-3 flex items-center gap-2 px-3 py-2.5 bg-[#E0F2FE] rounded-xl">
          <svg
            className="w-4 h-4 text-[#1A1A2E] shrink-0"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
          </svg>
          <span className="text-[13px] text-[#1A1A2E] flex-1 leading-snug">{location.address}</span>
          <button
            type="button"
            onClick={clearLocation}
            className="text-gray-400 hover:text-[#FF0064] transition-colors"
            aria-label="Clear location"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      )}

      {/* Visibility toggle — disabled until a location is selected */}
      <div
        className={`mt-4 flex items-center justify-between px-4 py-3.5 rounded-xl border border-gray-100 transition-opacity ${
          location ? 'bg-gray-50 opacity-100' : 'bg-gray-50 opacity-40 pointer-events-none'
        }`}
      >
        <div>
          <p className="text-[13px] font-medium text-[#1A1A2E]">Show location on profile</p>
          <p className="text-[11px] text-gray-400 mt-0.5">Visible to everyone who visits your page</p>
        </div>
        <button
          type="button"
          onClick={() => setShowLocation((v) => !v)}
          aria-checked={showLocation}
          role="switch"
          className={`relative w-11 h-6 rounded-full transition-colors focus:outline-none ${
            showLocation ? 'bg-[#1A1A2E]' : 'bg-gray-200'
          }`}
        >
          <span
            className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${
              showLocation ? 'translate-x-5' : 'translate-x-0'
            }`}
          />
        </button>
      </div>

      <div className="mt-8 flex gap-3">
        <button
          type="button"
          onClick={onBack}
          disabled={saving}
          className="px-6 py-3 rounded-xl border border-gray-200 text-[14px] font-medium text-gray-400 hover:border-gray-300 transition-colors disabled:opacity-50"
        >
          Back
        </button>
        <button
          type="button"
          onClick={handleFinish}
          disabled={saving}
          className="flex-1 py-3 rounded-xl bg-[#FF0064] text-white text-[14px] font-medium hover:bg-[#e0005a] transition-colors disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {saving ? (
            <>
              <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              Saving...
            </>
          ) : location ? (
            'Finish setup'
          ) : (
            'Skip & finish'
          )}
        </button>
      </div>
    </div>
  );
}
