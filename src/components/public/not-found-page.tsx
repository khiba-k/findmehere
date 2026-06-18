export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center px-6">
      <div className="text-center max-w-sm">
        <p className="text-[13px] text-[#1A1A2E]/30 mb-10">
          This page doesn&apos;t exist or isn&apos;t live yet.
        </p>

        <div className="flex items-center justify-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-[#FF0064]" />
          <span className="text-[13px] font-semibold text-[#1A1A2E]/30">FindMeHere</span>
        </div>
      </div>
    </div>
  );
}
