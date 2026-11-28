import type { Metadata, Viewport } from "next";
import "@fontsource-variable/manrope";
import "@fontsource/instrument-serif";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://bpishotit.studio"),
  title: {
    default: "BPI Shot It — Stories, held still.",
    template: "%s — BPI Shot It",
  },
  description:
    "BPI Shot It is an independent photography studio creating honest, atmospheric imagery for people, brands and celebrations.",
  openGraph: {
    title: "BPI Shot It — Stories, held still.",
    description:
      "Honest, atmospheric imagery for people, brands and celebrations who care about how it feels.",
    type: "website",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#f4f1ea",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
