import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "A little midnight magic — Happy New Year 2027",
  description:
    "A little note, a little starlight, and every good wish for your 2027. Made with love by Sai Patnam.",
  openGraph: {
    title: "A little midnight magic — Happy New Year 2027",
    description: "A new year, a fresh beginning, and a little wish just for you.",
    type: "website",
  },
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
