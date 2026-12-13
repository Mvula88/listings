import type { Metadata } from "next";
import localFont from "next/font/local";
import { ToastProvider } from "@/components/providers/toast-provider";
import { CookieConsent } from "@/components/legal/cookie-consent";
import { Toaster } from "sonner";
import { GoogleAnalytics } from "@/components/analytics/google-analytics";
import MetaPixel from "@/components/analytics/meta-pixel";
import "./globals.css";

// Inter for the whole site: text, headings and prices. The font file is part of
// the project (Latin characters, all weights), so pages and builds never depend
// on reaching Google Fonts.
const inter = localFont({
  src: "./fonts/Inter-latin.woff2",
  weight: "100 900",
  style: "normal",
  display: "swap",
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
        <MetaPixel />
        <ToastProvider>
          {children}
        </ToastProvider>
        <CookieConsent />
        <Toaster position="top-center" richColors closeButton />
      </body>
    </html>
  );
}
