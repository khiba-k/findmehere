const integrations = [
  "Google Calendar",
  "Microsoft Outlook",
  "Google Meet",
  "WhatsApp notifications",
  "Email confirmations",
];

export default function LogosStrip() {
  return (
    <div className="px-[5%] py-8 border-t border-b border-gray-100 bg-gray-50">
      <p className="text-center text-[13px] text-gray-400 font-medium mb-5">
        Works with the tools you already use
      </p>
      <div className="flex items-center justify-center gap-4 flex-wrap">
        {integrations.map((item) => (
          <div
            key={item}
            className="bg-white border border-gray-200 rounded-lg px-4 py-2 text-[13px] font-semibold text-gray-400"
          >
            {item}
          </div>
        ))}
      </div>
    </div>
  );
}