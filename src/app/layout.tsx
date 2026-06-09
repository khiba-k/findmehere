import { Plus_Jakarta_Sans } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";
import FloatingSidebar from "@/components/sidebar/floating-sidebar";

// Google font
const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

// Clash Display — download from fontshare.com and put in /public/fonts/
const clash = localFont({
  src: [
    { path: "../../public/fonts/ClashDisplay-Medium.woff2", weight: "500" },
    { path: "../../public/fonts/ClashDisplay-Semibold.woff2", weight: "600" },
    { path: "../../public/fonts/ClashDisplay-Bold.woff2", weight: "700" },
  ],
  variable: "--font-clash",
  display: "swap",
});

export const metadata = {
  title: "FindMeHere — Your professional presence, one link",
  description:
    "No website needed. Connect your calendar, set your availability, share your link. Done in 10 minutes.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${jakarta.variable} ${clash.variable} font-jakarta antialiased`}>
        <FloatingSidebar />
        {children}
      </body>
    </html>
  );
}