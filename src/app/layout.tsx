import type { Metadata, Viewport } from "next";
import { Kanit } from "next/font/google";
import "./globals.css";
import { PasscodeGate } from "@/components/PasscodeGate";

const kanit = Kanit({
  variable: "--font-kanit",
  subsets: ["thai", "latin"],
  weight: ["300", "400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "ดาวโชแปง",
  description: "แอพติดตามดาวทำความดีของโชแปง",
};

export const viewport: Viewport = {
  themeColor: "#fdf6ec",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="th" className={`${kanit.variable} h-full antialiased`}>
      <body className="min-h-full bg-[var(--color-bg)] font-sans text-[var(--color-ink)]">
        <PasscodeGate>{children}</PasscodeGate>
      </body>
    </html>
  );
}
