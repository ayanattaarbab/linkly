import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Toaster } from "sonner";

export const metadata: Metadata = {
  title: {
    default: "Linkly - Make Every Link Count",
    template: "%s | Linkly",
  },
  description:
    "Transform long URLs into short, memorable, shareable links. Track clicks, analyze real-time insights, generate custom QR codes, and grow your brand with Linkly.",
  keywords: [
    "URL shortener",
    "link management",
    "branded short links",
    "click analytics",
    "QR code generator",
    "link tracking SaaS",
  ],
  authors: [{ name: "Linkly Inc." }],
  creator: "Linkly",
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "https://linkly.sh"),
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://linkly.sh",
    title: "Linkly — Make Every Link Count",
    description:
      "Transform long URLs into short, memorable, shareable links. Track clicks, analyze real-time insights, generate custom QR codes, and grow your brand with Linkly.",
    siteName: "Linkly",
  },
  twitter: {
    card: "summary_large_image",
    title: "Linkly — Make Every Link Count",
    description:
      "Short links. Bigger possibilities. Create, share, and understand every click.",
  },
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
    apple: "/favicon.svg",
  },
};

export const viewport: Viewport = {
  themeColor: "#141713",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-canvas text-ink antialiased flex flex-col font-sans">
        {children}
        <Toaster position="bottom-right" richColors closeButton />
      </body>
    </html>
  );
}
