import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "PulseCheck — AI User Feedback & Roadmap Prioritizer",
  description:
    "Turn raw customer feedback into RICE-prioritized roadmaps and evidence-backed 1-page PRDs.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
