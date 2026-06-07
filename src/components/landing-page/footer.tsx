export default function Footer() {
  return (
    <footer className="bg-[#1A1A2E] px-[5%] py-8 flex items-center justify-between flex-wrap gap-3">
      <div className="flex items-center gap-2 font-clash text-[18px] font-bold text-white">
        <span className="w-2 h-2 rounded-full bg-[#0BBFB0] inline-block" />
        FindMeHere
      </div>
      <p className="text-[13px] text-white/40">
        © 2026 FindMeHere · findmehere.co.za · Built in South Africa 🇿🇦
      </p>
    </footer>
  );
}