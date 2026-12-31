import type { Metadata, Viewport } from "next";
import "./globals.css";

const deploymentHost =
  process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;

export const metadata: Metadata = {
  metadataBase: new URL(deploymentHost ? `https://${deploymentHost}` : "http://localhost:3000"),
  title: "Happy New Year 2027 | A Magical Beginning",
  description:
    "Celebrate 2027 with a magical New Year greeting filled with happiness, fireworks, beautiful wishes, and unforgettable moments.",
  openGraph: {
    title: "Happy New Year 2027 | A Magical Beginning",
    description: "A magical New Year greeting filled with beautiful wishes and unforgettable moments.",
    type: "website",
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "A Magical Beginning — Happy New Year 2027" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Happy New Year 2027 | A Magical Beginning",
    description: "A magical New Year greeting filled with beautiful wishes and unforgettable moments.",
    images: ["/opengraph-image"],
  },
  icons: { icon: "/icon.svg" },
};

export const viewport: Viewport = {
  themeColor: "#050505",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
