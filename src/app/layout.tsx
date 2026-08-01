import {
  Plus_Jakarta_Sans,
  Pacifico,
  Nunito,
  Cormorant_Garamond,
  Jost,
  Playfair_Display,
  DM_Sans,
} from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";

// Google font
const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

// Template fonts — used by the public page templates (Buffay, Geller, Green)
const pacifico = Pacifico({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-pacifico",
  display: "swap",
});

const nunito = Nunito({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  variable: "--font-nunito",
  display: "swap",
});

const cormorantGaramond = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-cormorant",
  display: "swap",
});

const jost = Jost({
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  variable: "--font-jost",
  display: "swap",
});

const playfairDisplay = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "700", "900"],
  variable: "--font-playfair",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  variable: "--font-dm-sans",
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
    <html lang="en" className="scroll-smooth">
      <body
        className={`${jakarta.variable} ${clash.variable} ${pacifico.variable} ${nunito.variable} ${cormorantGaramond.variable} ${jost.variable} ${playfairDisplay.variable} ${dmSans.variable} font-jakarta antialiased`}
      >
        {children}
      </body>
    </html>
  );
}