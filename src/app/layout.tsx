import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { RPGProvider } from "@/context/RPGContext";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Habitku",
  description: "Minimalist RPG Habit Tracker",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <RPGProvider>
          <div id="app-container">
            {children}
          </div>
        </RPGProvider>
      </body>
    </html>
  );
}
