import type { Metadata, Viewport } from "next";
import { Frank_Ruhl_Libre, Heebo, Playfair_Display, Spline_Sans_Mono } from "next/font/google";
import "./globals.css";

const frankRuhl = Frank_Ruhl_Libre({
  subsets: ["hebrew", "latin"],
  weight: ["700"],
  variable: "--font-frank-ruhl",
  display: "swap",
});

const heebo = Heebo({
  subsets: ["hebrew", "latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-heebo",
  display: "swap",
});

// Latin serif for the "Bento.cake" title on the home hero (blush showcase template).
const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["600"],
  variable: "--font-playfair",
  display: "swap",
});

const splineMono = Spline_Sans_Mono({
  subsets: ["latin"],
  weight: ["500"],
  variable: "--font-spline-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Bento.cake",
  description: "עוגות ומגשים מתוקים שנאפים במיוחד בשבילך. בוחרים עוגה, תאריך ושעת איסוף, ומקבלים אישור.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="he"
      dir="rtl"
      className={`${frankRuhl.variable} ${heebo.variable} ${playfair.variable} ${splineMono.variable}`}
    >
      <head>
        {/* Icon font used by the prototype. next/font cannot load its FILL axis.
            display=block hides ligature names ("cake") until the font loads.
            This is the root layout, so the font loads on every page. */}
        {/* eslint-disable-next-line @next/next/google-font-display, @next/next/no-page-custom-font */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=block"
        />
      </head>
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
