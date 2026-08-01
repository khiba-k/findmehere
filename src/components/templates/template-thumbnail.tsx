import type { Template } from '@/types/user.types';

interface Props {
  template: Template;
  selected: boolean;
  onClick: () => void;
}

const TEMPLATE_LABELS: Record<Template, string> = {
  buffay: 'Buffay',
  geller: 'Geller',
  green: 'Green',
};

const TEMPLATE_SWATCHES: Record<Template, [string, string, string]> = {
  buffay: ['#FFD166', '#A8D8A8', '#FFB3C6'],
  geller: ['#2C1810', '#FAF7F2', '#C0392B'],
  green: ['#3D2314', '#C4956A', '#FDF8F5'],
};

export default function TemplateThumbnail({ template, selected, onClick }: Props) {
  const swatches = TEMPLATE_SWATCHES[template];

  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex flex-col items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white border-2 transition-colors duration-200 ${
        selected ? 'border-[#FF0064]' : 'border-[#E5E5E5]'
      }`}
    >
      <div className="flex gap-1">
        {swatches.map((color, i) => (
          <span
            key={i}
            className="w-3.5 h-3.5 rounded-full border border-black/5"
            style={{ backgroundColor: color }}
          />
        ))}
      </div>
      <span className="text-[11px] font-semibold text-[#1A1A2E]">{TEMPLATE_LABELS[template]}</span>
    </button>
  );
}
