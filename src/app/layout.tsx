import type { Metadata } from "next";
import { Inter, Geist_Mono, Baloo_Tamma_2 } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";

const inter = Inter({
  variable: "--font-sans-fallback",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const sixCaps = localFont({
  src: "../fonts/SixCaps-Regular.ttf",
  variable: "--font-six-caps",
  weight: "400",
});

const balooTamma = Baloo_Tamma_2({
  variable: "--font-baloo-tamma",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Altode",
  description: "Premium altitude tracker",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${geistMono.variable} ${sixCaps.variable} ${balooTamma.variable} h-full antialiased`}
    >
      <body className="h-full flex flex-col bg-black text-white selection:bg-white/20 font-sans">
        {children}
      </body>
    </html>
  );
}
