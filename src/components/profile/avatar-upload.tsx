'use client';

import { useEffect, useRef, useState } from 'react';
import { Camera } from 'lucide-react';

interface Props {
  isCompany: boolean;
  currentUrl?: string;
  file: File | null;
  onFileChange: (file: File | null) => void;
}

export default function AvatarUpload({ isCompany, currentUrl, file, onFileChange }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState('');

  useEffect(() => {
    if (!file) {
      setPreview('');
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const displayUrl = preview || currentUrl;
  const label = isCompany ? 'Logo or brand image' : 'Profile photo';

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const selected = e.target.files?.[0];
    if (selected) onFileChange(selected);
  }

  return (
    <div>
      <label className="block text-[13px] font-medium text-[#1A1A2E] mb-2">{label}</label>
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="w-20 h-20 rounded-full overflow-hidden border-2 border-dashed border-gray-200 hover:border-[#FF0064] transition-colors flex items-center justify-center bg-[#E0F2FE]/30 shrink-0 group"
        >
          {displayUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={displayUrl} alt={label} className="w-full h-full object-cover" />
          ) : (
            <Camera className="w-6 h-6 text-gray-300 group-hover:text-[#FF0064] transition-colors" />
          )}
        </button>

        <div className="flex flex-col gap-1">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="text-[13px] font-medium text-[#1A1A2E] underline underline-offset-2 hover:text-[#FF0064] transition-colors text-left"
          >
            {displayUrl ? 'Change image' : 'Upload image'}
          </button>
          {file && (
            <button
              type="button"
              onClick={() => onFileChange(null)}
              className="text-[12px] text-gray-400 underline underline-offset-2 hover:text-[#FF0064] transition-colors text-left"
            >
              Cancel selection
            </button>
          )}
        </div>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFile}
      />
    </div>
  );
}
