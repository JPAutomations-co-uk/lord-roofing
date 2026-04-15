import type { Metadata } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const spaceGrotesk = Space_Grotesk({ subsets: ["latin"], variable: "--font-space-grotesk" });

export const metadata: Metadata = {
  title: "Lord Roofing & Grounds Works | Premier North East Roofing Specialists",
  description: "The premier North East roofing and grounds works company. New roofs, repairs, flat roofing, solar panels, chimneys, fascias, grounds works and more. Serving 50+ locations across County Durham, Newcastle, Teesside, Sunderland and Northumberland.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.variable} ${spaceGrotesk.variable} font-sans bg-[var(--bg-primary)] text-[var(--text-primary)] antialiased`}>
        {children}
      </body>
    </html>
  );
}
