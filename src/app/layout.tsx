import type { Metadata } from "next";
import { Montserrat } from "next/font/google";
import "./globals.css";
import { property } from "@/data";
import { StoreHydration } from "@/components/store-hydration";

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-montserrat",
  display: "swap",
});

export const metadata: Metadata = {
  title: `${property.name} · Book your stay`,
  description: `Book your stay at ${property.name}, ${property.location}. Powered by Staydirect.`,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={montserrat.variable}>
      <body className="min-h-screen bg-page text-ink antialiased">
        <StoreHydration />
        {children}
      </body>
    </html>
  );
}
