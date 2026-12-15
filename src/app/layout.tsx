import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "PulseCheck — Customer Feedback & RICE Prioritization",
  description:
    "Turn raw customer feedback into RICE-prioritized roadmaps and evidence-backed 1-page PRDs.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-[#0E0E10] text-[#F4F4F5] font-sans antialiased selection:bg-[#3B82F6]/25 selection:text-[#F4F4F5]">
        {children}
      </body>
    </html>
  );
}
