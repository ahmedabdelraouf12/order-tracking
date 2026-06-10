import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AppRuntime } from "@/components/app-runtime";
import { ThemeProvider } from "@/components/theme-provider";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "TrackSystem",
  description: "Shipping and order tracking SaaS MVP"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" dir="ltr" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans`}>
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
          <AppRuntime />
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
