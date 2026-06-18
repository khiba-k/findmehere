const integrations = [
  { src: '/images/google-calendar.png', label: 'Google Calendar' },
  { src: '/images/microsoft-outlook.png', label: 'Microsoft Outlook' },
  { src: '/images/google-meet.png', label: 'Google Meet' },
  { src: '/images/microsoft-teams.png', label: 'Microsoft Teams' },
  { src: '/images/gmail.png', label: 'Gmail' },
  { src: '/images/whatsapp.png', label: 'WhatsApp' },
];

export default function LogosStrip() {
  return (
    <div className="px-[5%] py-10 border-t border-b border-gray-100 bg-gray-50">
      <p className="text-center text-[13px] text-gray-400 font-medium mb-8">
        Works with the tools you already use
      </p>
      <div className="flex items-end justify-center gap-8 flex-wrap">
        {integrations.map((item) => (
          <div key={item.label} className="flex flex-col items-center gap-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={item.src}
              alt={item.label}
              className="w-9 h-9 object-contain"
            />
            <span className="text-[11px] text-gray-400 font-medium">{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
