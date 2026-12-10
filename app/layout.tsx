import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { ToastProvider } from "@/components/providers/toast-provider";
import { CookieConsent } from "@/components/legal/cookie-consent";
import { GoogleAnalytics } from "@/components/analytics/google-analytics";
import "./globals.css";

// Inter for the whole site: text, headings and prices
const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "Propzuri - Direct Property Connections",
  description: "Linking buyers and sellers directly without agent commissions. Save thousands with Propzuri.",
  keywords: "real estate, property, buy, sell, commission-free, no agent fees, direct sale, Namibia, South Africa",
  authors: [{ name: "Propzuri" }],
  icons: {
    icon: "/icon.png",
    apple: "/apple-touch-icon.png",
  },
  openGraph: {
    title: "Propzuri - Direct Property Connections",
    description: "Linking buyers and sellers directly without agent commissions. Save thousands with Propzuri.",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Propzuri - Direct Property Connections",
    description: "Linking buyers and sellers directly without agent commissions. Save thousands with Propzuri.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.variable} font-sans antialiased`}>
        <GoogleAnalytics />
        <ToastProvider>
          {children}
        </ToastProvider>
        <CookieConsent />
      </body>
    </html>
  );
}
