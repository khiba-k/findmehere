'use client';

import { useEffect, useRef, useState } from 'react';
import { importLibrary, setOptions } from '@googlemaps/js-api-loader';
import { Info, MapPin, X } from 'lucide-react';

export interface LocationValue {
  address?: string;
  lat?: number;
  lng?: number;
  showLocation: boolean;
}

interface Props {
  value: LocationValue;
  onChange: (value: LocationValue) => void;
  hideToggle?: boolean;
}

export default function LocationForm({ value, onChange, hideToggle = false }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const autocompleteRef = useRef<google.maps.places.Autocomplete | null>(null);
  const [loadError, setLoadError] = useState('');
  const [showTooltip, setShowTooltip] = useState(false);

  useEffect(() => {
    setOptions({
      key: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ?? '',
      v: 'weekly',
    });

    importLibrary('places')
      .then(placesLib => {
        if (!inputRef.current) return;
        const ac = new placesLib.Autocomplete(inputRef.current, {
          fields: ['formatted_address', 'geometry'],
        });
        autocompleteRef.current = ac;
        ac.addListener('place_changed', () => {
          const place = ac.getPlace();
          if (!place.geometry?.location || !place.formatted_address) return;
          onChange({
            address: place.formatted_address,
            lat: place.geometry.location.lat(),
            lng: place.geometry.location.lng(),
            showLocation: value.showLocation,
          });
        });
      })
      .catch(() => setLoadError('Could not load location search. Check your API key.'));

    return () => {
      if (autocompleteRef.current) {
        google.maps.event.clearInstanceListeners(autocompleteRef.current);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function clearLocation() {
    onChange({ address: undefined, lat: undefined, lng: undefined, showLocation: false });
    if (inputRef.current) inputRef.current.value = '';
  }

  function toggleVisibility() {
    if (!value.address) return;
    onChange({ ...value, showLocation: !value.showLocation });
  }

  return (
    <div>
      <div className="flex items-center gap-1.5 mb-1.5">
        <label className="block text-[13px] font-medium text-[#1A1A2E]">Location</label>
        <div className="relative">
          <button
            type="button"
            onMouseEnter={() => setShowTooltip(true)}
            onMouseLeave={() => setShowTooltip(false)}
            onClick={() => setShowTooltip(v => !v)}
            className="text-gray-300 hover:text-[#1A1A2E] transition-colors"
            aria-label="Location info"
          >
            <Info className="w-3.5 h-3.5" />
          </button>
          {showTooltip && (
            <div className="absolute left-1/2 -translate-x-1/2 top-full mt-2 w-64 bg-[#1A1A2E] text-white text-[12px] leading-relaxed rounded-xl shadow-lg p-3 z-50">
              Only add a location if you offer in-person meetings. We use it to show clients
              where to find you and to generate directions via Google Maps.
            </div>
          )}
        </div>
      </div>

      {/* Search input */}
      <input
        ref={inputRef}
        type="text"
        defaultValue={value.address ?? ''}
        placeholder="e.g. Sandton, Johannesburg"
        disabled={!!value.address}
        className="w-full px-4 py-3 rounded-xl border border-gray-200 text-[14px] text-[#1A1A2E] placeholder-gray-300 focus:outline-none focus:border-[#1A1A2E] transition-colors disabled:bg-gray-50 disabled:text-gray-400"
      />
      {loadError && <p className="mt-1.5 text-[12px] text-[#FF0064]">{loadError}</p>}

      {/* Selected location chip */}
      {value.address && (
        <div className="mt-3 flex items-center gap-2 px-3 py-2.5 bg-[#E0F2FE] rounded-xl">
          <MapPin className="w-4 h-4 text-[#1A1A2E] shrink-0" />
          <span className="text-[13px] text-[#1A1A2E] flex-1 leading-snug">{value.address}</span>
          <button
            type="button"
            onClick={clearLocation}
            className="text-gray-400 hover:text-[#FF0064] transition-colors"
            aria-label="Clear location"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Visibility toggle — disabled until a location is selected */}
      {!hideToggle && (
        <div
          className={`mt-3 flex items-center justify-between px-4 py-3.5 rounded-xl border border-gray-100 transition-opacity ${
            value.address ? 'bg-gray-50 opacity-100' : 'bg-gray-50 opacity-40 pointer-events-none'
          }`}
        >
          <div>
            <p className="text-[13px] font-medium text-[#1A1A2E]">Show location on profile</p>
            <p className="text-[11px] text-gray-400 mt-0.5">Visible to everyone who visits your page</p>
          </div>
          <button
            type="button"
            onClick={toggleVisibility}
            aria-checked={value.showLocation}
            role="switch"
            className={`relative w-11 h-6 rounded-full transition-colors focus:outline-none ${
              value.showLocation ? 'bg-[#1A1A2E]' : 'bg-gray-200'
            }`}
          >
            <span
              className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${
                value.showLocation ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>
      )}
    </div>
  );
}
