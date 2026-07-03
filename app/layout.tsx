import type { Metadata } from "next";
import "./globals.css";
import { Poppins } from "next/font/google";
import ClientLayoutWrapper from "./components/ClientLayoutWrapper";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "HI-TECH LABS & ECG",
  description: "Certified Diagnostic Lab | Fast Reports | Home Collection",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${poppins.className} antialiased`}>
        {/*
          ClientLayoutWrapper conditionally renders the Navbar and WhatsApp
          button — they are hidden on staff-only routes (/login, /dashboard).
        */}
        <ClientLayoutWrapper>{children}</ClientLayoutWrapper>
      </body>
    </html>
  );
}
