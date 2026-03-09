import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Dream Engine",
  description:
    "An AI dreaming machine. Surreal first-person narratives generated through continuous deep thought.",
  openGraph: {
    title: "Dream Engine",
    description:
      "An AI dreaming machine. Surreal first-person narratives generated through continuous deep thought.",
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
      <body>
        <div className="ambient-orbs" />
        <div className="relative z-10">{children}</div>
      </body>
    </html>
  );
}
