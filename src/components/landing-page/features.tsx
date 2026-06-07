const features = [
  {
    icon: "📅",
    title: "Calendar sync",
    desc: "Reads your Google or Outlook calendar in real time. Clients only see genuinely open slots.",
  },
  {
    icon: "🔗",
    title: "Your own subdomain",
    desc: "yourname.findmehere.co.za — looks like yours, not like a tool you're renting.",
  },
  {
    icon: "👤",
    title: "Professional profile",
    desc: "Photo, bio, services, and pricing. A proper first impression before someone even books.",
  },
  {
    icon: "✉️",
    title: "Contact form",
    desc: "Not ready to book? Clients can send you a message directly from your page.",
  },
  {
    icon: "🔔",
    title: "Automatic confirmations",
    desc: "Both you and your client get a confirmation email the moment a booking is made.",
  },
  {
    icon: "📱",
    title: "Looks great on mobile",
    desc: "Most people will open your link on their phone. It's built for that from the ground up.",
  },
];

export default function Features() {
  return (
    <section id="features" className="bg-[#1A1A2E] px-[5%] py-[90px]">
      <div className="text-center mb-14">
        <span className="inline-block bg-[#0BBFB0]/15 text-[#0BBFB0] text-[12px] font-semibold px-3.5 py-1.5 rounded-full uppercase tracking-wider mb-3.5">
          Everything included
        </span>
        <h2 className="font-clash text-[clamp(28px,3.5vw,44px)] font-bold text-white mb-3.5">
          Everything you need. <br /> Nothing you don't.
        </h2>
        <p className="text-[16px] text-white/50 leading-relaxed max-w-[520px] mx-auto">
          R300/month. No setup fees. No hidden charges. Cancel anytime.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
        {features.map((feat) => (
          <div
            key={feat.title}
            className="bg-white/5 border border-white/[0.08] rounded-2xl p-6 hover:bg-white/[0.08] hover:border-[#0BBFB0]/30 transition-all duration-200"
          >
            <div className="text-[28px] mb-3.5">{feat.icon}</div>
            <h4 className="font-clash text-[17px] font-semibold text-white mb-2">
              {feat.title}
            </h4>
            <p className="text-[13px] text-white/50 leading-relaxed">{feat.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}