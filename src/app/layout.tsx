import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AI Dream Engine",
  description: "Let an AI dream. Surreal, first-person narratives generated from random concept seeds.",
  openGraph: {
    title: "AI Dream Engine",
    description: "Let an AI dream. Surreal, first-person narratives generated from random concept seeds.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="dream-gradient min-h-screen">
        <div className="grain-overlay" />
        {children}
      </body>
    </html>
  );
}
