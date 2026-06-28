import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Rent Receipt OS — Professional Rent Records & Verification",
  description: "Kenyan Rent Receipts with KRA MRI tax filing, Rent Disputes Tribunal audit trails, and tenant credit scoring.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
