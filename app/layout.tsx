import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/lib/auth-context";
import { AuthGuard } from "@/components/auth-guard";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.redfoxcrm.com"),
  title: "RedFox CRM - Holiday Lighting Installer Software",
  description:
    "Holiday lighting CRM for professional installers — manage customers, estimates, jobs, schedules, and invoices.",
  keywords: ["CRM", "holiday lighting", "installer software", "scheduling", "invoices", "estimates"],
  icons: {
    icon: "/favicon.png",
  },
  openGraph: {
    type: "website",
    siteName: "RedFox CRM",
    title: "RedFox CRM - Holiday Lighting Installer Software",
    description: "The CRM built for holiday and landscape lighting installers.",
    images: [{ url: "/hero-screenshot.png", width: 900, height: 620, alt: "RedFox CRM map and route planning feature" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "RedFox CRM - Holiday Lighting Installer Software",
    description: "The CRM built for holiday and landscape lighting installers.",
    images: ["/hero-screenshot.png"],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#c2381e",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} bg-background h-full antialiased`}
    >
      <body className="h-full">
        <AuthProvider>
          <AuthGuard>{children}</AuthGuard>
        </AuthProvider>
      </body>
    </html>
  );
}
