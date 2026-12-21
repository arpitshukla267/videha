import type { Metadata, Viewport } from "next";
import "./globals.css";
import { base } from "../lib/routes";
export const metadata: Metadata = {
  metadataBase: new URL(base),
  title: { template: "%s | Videha Overseas", default: "Videha Overseas" },
  icons: { icon: "/images/logo.png" },
};
export const viewport: Viewport = {
  themeColor: "#01370e",
  width: "device-width",
  initialScale: 1,
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a className="skip" href="#main">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
