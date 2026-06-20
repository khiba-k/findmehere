const steps = [
  {
    num: "1",
    color: "bg-[#E0FAF8] text-[#089088]",
    title: "Sign in with Google or Microsoft",
    desc: "Connect your existing calendar in one click. We read your busy times so you never get double-booked.",
  },
  {
    num: "2",
    color: "bg-[#FEF3DC] text-[#B87800]",
    title: "Build your profile",
    desc: "Add your name, photo, and a short bio so clients know exactly who they're booking with.",
  },
  {
    num: "3",
    color: "bg-[#EDE8F8] text-[#7C5CBF]",
    title: "Set your availability",
    desc: "Pick the days and hours you're open for bookings. We handle the rest.",
  },
  {
    num: "4",
    color: "bg-[#FFE8EF] text-[#CC0050]",
    title: "List your services",
    desc: "Add the services you offer with durations and pricing so clients know what to book.",
  },
  {
    num: "5",
    color: "bg-[#F0F0FF] text-[#4B4BB0]",
    title: "Share your link",
    desc: (
      <>
        Drop <strong>yourname.findmehere.co.za</strong> in your email signature,
        WhatsApp bio, or business card. Done.
      </>
    ),
  },
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="px-[5%] py-[90px]">
      <div className="text-center mb-14">
        <span className="inline-block bg-[#E0FAF8] text-[#089088] text-[12px] font-semibold px-3.5 py-1.5 rounded-full uppercase tracking-wider mb-3.5">
          How it works
        </span>
        <h2 className="font-clash text-[clamp(28px,3.5vw,44px)] font-bold text-[#1A1A2E] mb-3.5">
          Up and running in 5 steps
        </h2>
        <p className="text-[16px] text-gray-500 leading-relaxed max-w-[520px] mx-auto">
          No developers. No designers. No waiting. Just sign up and share your link.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
        {steps.map((step) => (
          <div
            key={step.num}
            className="bg-white border border-gray-100 rounded-2xl p-7 hover:-translate-y-1 hover:shadow-[0_12px_36px_rgba(26,26,46,0.08)] transition-all duration-200"
          >
            <div
              className={`w-11 h-11 rounded-xl flex items-center justify-center font-clash text-xl font-bold mb-4 ${step.color}`}
            >
              {step.num}
            </div>
            <h3 className="font-clash text-[18px] font-semibold text-[#1A1A2E] mb-2">
              {step.title}
            </h3>
            <p className="text-[14px] text-gray-500 leading-relaxed">{step.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
