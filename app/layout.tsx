import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ConvexClientProvider } from "@/components/ConvexClientProvider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

import { Toaster } from "sonner";
import AuthenticatedUser from "@/components/AuthenticatedUser";
import GlobalErrorSuppressor from "@/components/GlobalErrorSuppressor";

export const metadata: Metadata = {
  title: "LiveChat - Modern Messaging",
  description: "A production-quality real-time LiveChat web application.",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover", // allows content under iOS notch
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <ConvexClientProvider>
          <GlobalErrorSuppressor />
          <Toaster richColors position="top-center" />
          {children}
          <AuthenticatedUser />
        </ConvexClientProvider>
      </body>
    </html>
  );
}
