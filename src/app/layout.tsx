import type { Metadata } from "next";
import { Space_Grotesk, Space_Mono, Instrument_Serif } from "next/font/google";
import { StudioCursor } from "@/components/shared/StudioCursor";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

const spaceMono = Space_Mono({
  variable: "--font-space-mono",
  subsets: ["latin"],
  weight: ["400", "700"],
});

const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  title: "Sri Sakthi Kumar M — UI/UX Designer & UI Developer",
  description:
    "UI/UX Designer with 1.5+ years on a 59-module B2B logistics SaaS platform. Interactive 3D Sky Studio portfolio showcasing UX case studies, Figma design systems, and shipped frontend work.",
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "32x32" },
    ],
    shortcut: "/icon.svg",
    apple: "/icon.svg",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${spaceGrotesk.variable} ${spaceMono.variable} ${instrumentSerif.variable} h-full antialiased`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{if('scrollRestoration'in history)history.scrollRestoration='manual';if(location.pathname==='/'&&!location.hash)window.scrollTo(0,0);}catch(e){}",
          }}
        />
        <link
          rel="preload"
          href="/models/sakthi_head.glb"
          as="fetch"
          crossOrigin="anonymous"
          fetchPriority="high"
        />
        <link
          rel="preload"
          href="/worlds/vista_alpine_sea.jpg"
          as="image"
          fetchPriority="high"
        />
      </head>
      <body className="min-h-full flex flex-col selection:bg-[#CEE49F] selection:text-[#0B0B0B]">
        <StudioCursor />
        {children}
      </body>
    </html>
  );
}
