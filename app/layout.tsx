import type { Metadata, Viewport } from "next";
import { Inter, Cedarville_Cursive, Roboto_Flex } from "next/font/google";
import type { PropsWithChildren } from "react";

import { Footer } from "@/components/main/footer";
import { Navbar } from "@/components/main/navbar";
import { StarsCanvas } from "@/components/main/star-background";

import ErrorBoundary from "@/components/error-boundary";
import ClickSpark from "@/components/ui/click-spark";
import { SpinningText } from "@/components/ui/spinning-text";
import { siteConfig } from "@/config";
import { cn } from "@/lib/utils";
import { Analytics } from "@vercel/analytics/react";

import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

const cedarville = Cedarville_Cursive({
  subsets: ["latin"],
  weight: "400",
  display: "swap",
  variable: "--font-cedarville",
});

const robotoFlex = Roboto_Flex({
  subsets: ["latin"],
  axes: ["opsz"],
  display: "swap",
  variable: "--font-roboto-flex",
});

export const viewport: Viewport = {
  themeColor: "#F1F6F9",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
};

export const metadata: Metadata = siteConfig;

export default function RootLayout({ children }: PropsWithChildren) {
  return (
    <html
      lang="en"
      className={cn(inter.variable, cedarville.variable, robotoFlex.variable)}
      suppressHydrationWarning
    >
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <meta name="theme-color" content="#F1F6F9" />
        <meta name="color-scheme" content="light" />

        <meta name="msapplication-TileColor" content="#F1F6F9" />
      </head>
      <body
        className={cn(
          "bg-[#F1F6F9] text-[#212A3E] overflow-y-scroll overflow-x-hidden antialiased",
          inter.className,
          "min-h-screen font-sans",
        )}
        suppressHydrationWarning
      >
        <ErrorBoundary>
          <ClickSpark
            sparkColor="#212A3E"
            sparkSize={10}
            sparkRadius={15}
            sparkCount={8}
            duration={400}
          >
            <div className="relative w-full min-h-screen">
              <Navbar />
              <StarsCanvas />
              <main className="relative w-full">{children}</main>
              <Footer />
            </div>
            <a
              href="#home"
              aria-label="Back to top"
              className="fixed bottom-6 right-6 z-40 hidden sm:flex items-center justify-center w-32 h-32 rounded-full pointer-events-auto group"
            >
              <SpinningText
                radius={5.5}
                duration={12}
                className="text-xs font-bold uppercase tracking-widest text-[#212A3E]/85 group-hover:text-[#212A3E] transition-colors"
              >
                secure • explore • learn •
              </SpinningText>
              <span className="absolute w-2.5 h-2.5 rounded-full bg-[#212A3E] group-hover:scale-125 transition-transform" />
            </a>
          </ClickSpark>
        </ErrorBoundary>
        <Analytics />
      </body>
    </html>
  );
}
