import { CheckCircle } from 'lucide-react';

interface Props {
  ownerName: string;
  bookerEmail: string;
}

export default function ConfirmationStep({ ownerName, bookerEmail }: Props) {
  return (
    <div className="flex flex-col items-center text-center py-8">
      <div className="w-16 h-16 rounded-full bg-[var(--t-section-bg,#E0F2FE)] flex items-center justify-center mb-6">
        <CheckCircle className="w-7 h-7 text-[var(--t-text,#1A1A2E)]/50" />
      </div>

      <h2 className="font-[family-name:var(--t-display-font,var(--font-clash))] font-bold text-[22px] text-[var(--t-text,#1A1A2E)] leading-tight mb-3">
        Your request has been sent!
      </h2>

      <p className="text-[14px] text-[var(--t-text,#1A1A2E)]/50 leading-relaxed max-w-[230px] mb-6">
        {ownerName} will be in touch to confirm your appointment.
      </p>

      {bookerEmail && (
        <div className="bg-[var(--t-section-bg,#E0F2FE)]/60 rounded-[var(--t-radius,1rem)] px-5 py-4 max-w-[260px]">
          <p className="text-[12px] text-[var(--t-text,#1A1A2E)]/40 mb-1">Keep an eye on your email at</p>
          <p className="text-[13px] font-semibold text-[var(--t-text,#1A1A2E)]/70 break-all">{bookerEmail}</p>
        </div>
      )}

      <div className="flex items-center gap-1.5 mt-14">
        <span className="w-1.5 h-1.5 rounded-full bg-[var(--t-accent,#FF0064)]" />
        <span className="text-[11px] text-[var(--t-text,#1A1A2E)]/25 font-medium">Powered by FindMeHere</span>
      </div>
    </div>
  );
}
