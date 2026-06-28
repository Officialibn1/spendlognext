import { Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";
import BottomNav from "@/components/layout/BottomNav";
import { Toaster } from "@/components/ui/sonner";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata = {
  title: "SpendLog — Track the small. Change the large.",
  description:
    "A personal expense tracker inspired by The Compound Effect. Log expenses in under 10 seconds.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "SpendLog",
  },
};

export const viewport = {
  themeColor: "#0F172A",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={inter.variable}>
      <head>
        <link rel="apple-touch-icon" href="/icons/icon-192.png" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta
          name="apple-mobile-web-app-status-bar-style"
          content="black-translucent"
        />
      </head>
      <body className="bg-[#0F172A] text-slate-50 font-sans antialiased">
        <Providers>
          <div className="flex justify-center min-h-screen">
            <div className="w-full max-w-107.5 relative">
              <main className="pb-24 ">{children}</main>
              <BottomNav />
              <Toaster />
            </div>
          </div>
        </Providers>
      </body>
    </html>
  );
}
