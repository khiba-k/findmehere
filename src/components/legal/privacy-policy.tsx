import Link from 'next/link';
import { ArrowLeft, ExternalLink } from 'lucide-react';

function Section({ id, heading, children }: { id: string; heading: string; children: React.ReactNode }) {
  return (
    <section id={id} className="py-8 border-b border-gray-100 last:border-0">
      <h2 className="font-clash font-bold text-[19px] text-[#1A1A2E] mb-4">{heading}</h2>
      <div className="space-y-3 text-[15px] text-[#1A1A2E]/65 leading-relaxed">{children}</div>
    </section>
  );
}

function Ul({ items }: { items: React.ReactNode[] }) {
  return (
    <ul className="space-y-1.5 pl-1">
      {items.map((item, i) => (
        <li key={i} className="flex gap-2.5">
          <span className="mt-[7px] w-1 h-1 rounded-full bg-[#0BBFB0] shrink-0" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

function ExtLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1 text-[#0BBFB0] hover:text-[#089088] transition-colors hover:underline underline-offset-2"
    >
      {children}
      <ExternalLink className="w-3 h-3 shrink-0" />
    </a>
  );
}

export default function PrivacyPolicy() {
  return (
    <div className="min-h-screen bg-white">

      {/* Hero header — matches landing page theme */}
      <div className="relative overflow-hidden bg-white px-5 pt-10 pb-14">
        {/* Background glows */}
        <div className="absolute top-[-80px] right-[-80px] w-[400px] h-[400px] rounded-full bg-[#0BBFB0]/10 pointer-events-none" />
        <div className="absolute bottom-[-60px] left-[-60px] w-[300px] h-[300px] rounded-full bg-[#7C5CBF]/10 pointer-events-none" />

        {/* Decorative shapes */}
        <div className="absolute top-[20%] right-[12%] w-10 h-10 bg-[#F5A623]/60 rounded-xl rotate-[15deg] hidden sm:block" />
        <div className="absolute bottom-[20%] right-[8%] w-5 h-5 bg-[#7C5CBF]/50 rounded-full hidden sm:block" />
        <div className="absolute top-[55%] left-[55%] w-3 h-3 bg-[#0BBFB0]/60 rotate-45 hidden sm:block" />

        <div className="relative z-10 max-w-3xl mx-auto">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-[13px] text-[#1A1A2E]/45 hover:text-[#1A1A2E] transition-colors mb-8"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to home
          </Link>

          {/* Wordmark */}
          <div className="mb-2">
            <span className="font-clash text-[15px] font-bold tracking-tight text-[#1A1A2E]">
              Find<span className="text-[#0BBFB0]">Me</span>Here
            </span>
          </div>

          <h1 className="font-clash font-bold text-[clamp(28px,5vw,42px)] leading-[1.1] text-[#1A1A2E] mb-3">
            Privacy Policy
          </h1>

          <p className="text-[14px] text-[#1A1A2E]/40">Effective date: June 2026</p>
        </div>
      </div>

      {/* Body */}
      <div className="px-5 pb-10 max-w-3xl mx-auto">

        <Section id="introduction" heading="Introduction">
          <p>
            FindMeHere is a South African micro web presence and appointment booking platform. We help professionals — from psychologists to photographers — create a simple, shareable booking page so clients can find and book them with ease.
          </p>
          <p>
            FindMeHere is operated by <strong className="text-[#1A1A2E]">FindMeHere (Pty) Ltd</strong>. If you have any questions about this policy, you can reach us at{' '}
            <a href="mailto:info@findmehere.co.za" className="text-[#0BBFB0] hover:underline underline-offset-2">
              info@findmehere.co.za
            </a>.
          </p>
          <p>
            This policy explains what personal information we collect, why we collect it, how we use and protect it, and what your rights are. We comply with the{' '}
            <strong className="text-[#1A1A2E]">Protection of Personal Information Act (POPIA)</strong> of South Africa.
          </p>
        </Section>

        <Section id="who-this-applies-to" heading="Who this policy applies to">
          <p>This policy applies to three groups of people:</p>
          <Ul items={[
            <><strong className="text-[#1A1A2E]">Professionals</strong> — individuals or companies who sign up to create a FindMeHere page and receive booking requests.</>,
            <><strong className="text-[#1A1A2E]">Clients</strong> — people who visit a professional's page and submit a booking request.</>,
            <><strong className="text-[#1A1A2E]">Visitors</strong> — anyone who browses findmehere.co.za without signing up or booking.</>,
          ]} />
        </Section>

        <Section id="what-we-collect" heading="What data we collect">
          <p className="font-medium text-[#1A1A2E]">From professionals, we collect:</p>
          <Ul items={[
            'Full name or company name',
            'Email address (provided via Google or Microsoft sign-in)',
            'Cell phone number',
            'Profession (e.g. Psychologist, Attorney, Photographer)',
            'Profile picture or logo',
            'Bio and services offered',
            'Location — only if voluntarily provided and visibility is enabled',
            'Social media links — only if voluntarily added',
            'Google or Microsoft OAuth access tokens, stored securely and used only to read and write your calendar',
            'Calendar event data — read to determine availability, written when appointments are confirmed',
            'Your chosen subdomain for your public page',
            'Payment information — processed securely by Paystack. We never store card details.',
          ]} />

          <p className="font-medium text-[#1A1A2E] pt-2">From clients, we collect:</p>
          <Ul items={[
            'Full name',
            'Email address',
            'Cell phone number',
          ]} />

          <p className="font-medium text-[#1A1A2E] pt-2">Automatically from all users:</p>
          <Ul items={[
            'IP address',
            'Browser type and version',
            'Device type',
            'Pages visited and timestamps',
          ]} />
          <p className="text-[13px] text-[#1A1A2E]/40 mt-1">
            Collected automatically by Firebase and Vercel infrastructure as part of normal platform operation.
          </p>
        </Section>

        <Section id="why-we-collect" heading="Why we collect this data">
          <Ul items={[
            "To create and display the professional's public booking page",
            'To sync with Google Calendar or Microsoft Outlook to show real, accurate availability',
            'To create calendar events when appointments are confirmed',
            'To send appointment notification and confirmation emails',
            'To process subscription payments',
            'To improve the platform and diagnose technical issues',
          ]} />
          <p className="mt-4 font-medium text-[#1A1A2E]">
            We do not sell your data to third parties. Ever.
          </p>
        </Section>

        <Section id="calendar-access" heading="Calendar access">
          <p>
            Calendar integration is an important part of FindMeHere, so we want to be fully transparent about how it works.
          </p>
          <Ul items={[
            'We request read access to your Google or Microsoft calendar to check for existing busy times and display accurate availability to clients.',
            'We request write access to create a calendar event when an appointment is confirmed.',
            'For virtual appointments, we automatically generate a Google Meet or Microsoft Teams link.',
            'OAuth tokens are stored securely in our database to maintain the calendar connection between sessions.',
            'You can disconnect your calendar at any time from your availability settings.',
            'We never share your calendar data with any third party.',
          ]} />
        </Section>

        <Section id="third-party-services" heading="Third-party services">
          <p>FindMeHere uses the following third-party services. Each has its own privacy policy.</p>
          <div className="space-y-3 mt-2">
            {[
              {
                name: 'Google',
                desc: 'Sign-in, Google Calendar API, and Google Meet link generation.',
                href: 'https://policies.google.com/privacy',
              },
              {
                name: 'Microsoft',
                desc: 'Sign-in, Microsoft Outlook Calendar API, Microsoft Teams link generation, and transactional email sending.',
                href: 'https://privacy.microsoft.com/en-us/privacystatement',
              },
              {
                name: 'Firebase (Google)',
                desc: 'Authentication, database storage, and file storage.',
                href: 'https://firebase.google.com/support/privacy',
              },
              {
                name: 'Vercel',
                desc: 'Platform hosting and infrastructure.',
                href: 'https://vercel.com/legal/privacy-policy',
              },
              {
                name: 'Paystack',
                desc: 'Payment processing. Card details are never stored by FindMeHere.',
                href: 'https://paystack.com/terms',
              },
            ].map(({ name, desc, href }) => (
              <div key={name} className="flex items-start gap-3 p-4 rounded-2xl bg-gray-50/70 border border-gray-100">
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-[#1A1A2E] text-[14px]">{name}</p>
                  <p className="text-[13px] text-[#1A1A2E]/50 mt-0.5">{desc}</p>
                </div>
                <ExtLink href={href}>Privacy policy</ExtLink>
              </div>
            ))}
          </div>
        </Section>

        <Section id="data-retention" heading="Data retention">
          <Ul items={[
            'Professional account data is retained while the account is active and for 12 months after cancellation.',
            'Client booking data is retained for 24 months.',
            'OAuth tokens are refreshed automatically and permanently deleted when you disconnect your calendar.',
            'You may request deletion of your data at any time by contacting us.',
          ]} />
        </Section>

        <Section id="your-rights" heading="Your rights under POPIA">
          <p>As a data subject under South African law, you have the right to:</p>
          <Ul items={[
            'Know what personal information we hold about you',
            'Access your personal information',
            'Correct inaccurate information',
            'Request deletion of your information',
            'Object to the processing of your information',
          ]} />
          <p className="mt-3">
            To exercise any of these rights, contact us at{' '}
            <a href="mailto:info@findmehere.co.za" className="text-[#0BBFB0] hover:underline underline-offset-2">
              info@findmehere.co.za
            </a>
            . We will respond within 30 days.
          </p>
        </Section>

        <Section id="data-security" heading="Data security">
          <Ul items={[
            'All data is transmitted over HTTPS.',
            'Data is stored in Google Firebase infrastructure with industry-standard security controls.',
            'OAuth tokens are stored securely server-side and never exposed to the client browser.',
            'Access to production data is restricted to authorised team members only.',
          ]} />
          <p className="mt-3">
            We cannot guarantee absolute security, but we take all reasonable precautions to protect your personal information.
          </p>
        </Section>

        <Section id="cookies" heading="Cookies and session data">
          <Ul items={[
            'We use session cookies for authentication, managed by Firebase Auth.',
            'We do not use advertising or tracking cookies.',
            'We do not use third-party analytics cookies.',
          ]} />
        </Section>

        <Section id="children" heading="Children">
          <p>
            FindMeHere is not intended for use by anyone under the age of 18. We do not knowingly collect personal information from minors.
          </p>
          <p>
            If you believe a minor has provided us with personal information, please contact us at{' '}
            <a href="mailto:info@findmehere.co.za" className="text-[#0BBFB0] hover:underline underline-offset-2">
              info@findmehere.co.za
            </a>{' '}
            and we will delete it promptly.
          </p>
        </Section>

        <Section id="changes" heading="Changes to this policy">
          <p>
            We may update this policy from time to time. Changes will be posted on this page with an updated effective date. Continued use of FindMeHere after changes are posted constitutes your acceptance of the updated policy.
          </p>
        </Section>

        <Section id="contact" heading="Contact us">
          <div className="p-5 rounded-2xl bg-[#E0FAF8] border border-[#0BBFB0]/20">
            <p className="font-clash font-bold text-[16px] text-[#1A1A2E] mb-2">FindMeHere (Pty) Ltd</p>
            <p>
              <a href="mailto:info@findmehere.co.za" className="text-[#0BBFB0] hover:underline underline-offset-2">
                info@findmehere.co.za
              </a>
            </p>
            <p className="text-[13px] text-[#1A1A2E]/45 mt-1">South Africa</p>
          </div>
        </Section>

      </div>

      {/* Footer */}
      <div className="border-t border-gray-100 px-5 py-6">
        <div className="max-w-3xl mx-auto flex items-center justify-between gap-4">
          <p className="text-[12px] text-[#1A1A2E]/30">© 2026 FindMeHere · findmehere.co.za</p>
          <Link href="/" className="text-[12px] text-[#1A1A2E]/45 hover:text-[#1A1A2E] transition-colors">
            Back to home
          </Link>
        </div>
      </div>

    </div>
  );
}
