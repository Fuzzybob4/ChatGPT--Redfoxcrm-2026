import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Log In - RedFox CRM",
  description: "Log in to your RedFox CRM account.",
  alternates: { canonical: "/login" },
  robots: { index: false, follow: true },
};

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return children;
}
