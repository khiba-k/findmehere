const segments = [
  { emoji: "🩺", title: "Doctors & Psychologists", desc: "Private practice made simple" },
  { emoji: "⚖️", title: "Attorneys & Advocates", desc: "Book consultations effortlessly" },
  { emoji: "📊", title: "Accountants & Advisors", desc: "Especially busy during tax season" },
  { emoji: "📚", title: "Tutors & Coaches", desc: "Fill your schedule without the admin" },
  { emoji: "📸", title: "Photographers", desc: "Show your work, take bookings" },
  { emoji: "💆", title: "Therapists & Wellness", desc: "Let clients find and book you" },
  { emoji: "💼", title: "Consultants", desc: "One link for all your intake calls" },
  { emoji: "✂️", title: "Stylists & Beauty", desc: "No more WhatsApp booking chaos" },
];

export default function WhoItsFor() {
  return (
    <section id="who-its-for" className="px-[5%] py-[90px]">
      <div className="text-center mb-12">
        <span className="inline-block bg-[#EDE8F8] text-[#7C5CBF] text-[12px] font-semibold px-3.5 py-1.5 rounded-full uppercase tracking-wider mb-3.5">
          Built for
        </span>
        <h2 className="font-clash text-[clamp(28px,3.5vw,44px)] font-bold text-[#1A1A2E]">
          Perfect for anyone who <br /> works by appointment
        </h2>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
        {segments.map((seg) => (
          <div
            key={seg.title}
            className="bg-gray-50 border border-transparent rounded-2xl p-5 text-center hover:border-[#0BBFB0] hover:bg-[#E0FAF8] transition-all duration-200 cursor-default"
          >
            <div className="text-[32px] mb-2.5">{seg.emoji}</div>
            <h4 className="font-clash text-[15px] font-semibold text-[#1A1A2E] mb-1">
              {seg.title}
            </h4>
            <p className="text-[12px] text-gray-400">{seg.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}