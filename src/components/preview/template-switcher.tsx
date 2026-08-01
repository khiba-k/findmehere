'use client';

import { useState } from 'react';
import type { User, Template } from '@/types/user.types';
import type { Availability } from '@/types/availability.types';
import type { Service } from '@/types/service.types';
import { updateUser } from '@/lib/firebase/users.services';
import TemplateThumbnail from '@/components/templates/template-thumbnail';
import BuffayTemplate from '@/components/templates/buffay-template';
import GellerTemplate from '@/components/templates/geller-template';
import GreenTemplate from '@/components/templates/green-template';

interface Props {
  user: User;
  availability: Availability | null;
  services: Service[];
}

const TEMPLATES: Template[] = ['buffay', 'geller', 'green'];

const TEMPLATE_COMPONENTS: Record<
  Template,
  React.FC<{ user: User; availability: Availability | null; services: Service[]; isPreview?: boolean }>
> = {
  buffay: BuffayTemplate,
  geller: GellerTemplate,
  green: GreenTemplate,
};

export default function TemplateSwitcher({ user, availability, services }: Props) {
  const [savedTemplate, setSavedTemplate] = useState<Template>(user.template ?? 'buffay');
  const [selected, setSelected] = useState<Template>(savedTemplate);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const isDirty = selected !== savedTemplate;
  const SelectedTemplate = TEMPLATE_COMPONENTS[selected];

  async function handleSave() {
    setSaving(true);
    try {
      await updateUser(user.uid, { template: selected });
      setSavedTemplate(selected);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <div className="sticky top-0 z-40 bg-white border-b border-[#E5E5E5] px-5 py-2.5">
        <div className="flex items-center justify-center gap-2.5 max-w-3xl mx-auto flex-wrap">
          {TEMPLATES.map(t => (
            <TemplateThumbnail key={t} template={t} selected={selected === t} onClick={() => setSelected(t)} />
          ))}

          {isDirty && (
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#FF0064]" aria-label="Unsaved changes" />
              <button
                type="button"
                onClick={handleSave}
                disabled={saving}
                className="px-3 py-1.5 rounded-lg bg-[#FF0064] text-white text-[12px] font-semibold hover:opacity-90 transition-opacity disabled:opacity-50"
              >
                {saving ? 'Saving…' : 'Save template'}
              </button>
            </div>
          )}

          {!isDirty && saved && (
            <span className="text-[12px] font-semibold text-green-600">Saved!</span>
          )}
        </div>
      </div>

      <SelectedTemplate user={user} availability={availability} services={services} isPreview />
    </div>
  );
}
