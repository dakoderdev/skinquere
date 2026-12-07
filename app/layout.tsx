import type { Metadata, Viewport } from "next"
import { Geist, Geist_Mono } from "next/font/google"
import localFont from "next/font/local"

import "./globals.css"
import { Nav } from "@/components/nav"
import { Pwa } from "@/components/pwa"
import { cn } from "@/lib/utils";

const tiltWarp = localFont({
  src: "../fonts/TiltWarp.woff2",
  variable: "--font-display",
})

const geist = Geist({subsets:['latin'],variable:'--font-sans'})

const fontMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  // Only the product card uses it, so it loads when needed instead of on every page.
  preload: false,
})

export const metadata: Metadata = {
  title: "Skinquere",
  description: "A quick daily skin check-in: how it feels, what you used, and what reacted.",
  appleWebApp: { title: "skinquere", capable: true, statusBarStyle: "default" },
}

export const viewport: Viewport = {
  themeColor: "#f6fcf7",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      className={cn("antialiased", fontMono.variable, "font-sans", geist.variable, tiltWarp.variable)}
    >
      <body className="pb-24 md:pb-0">
        <Pwa />
        <Nav />
        {children}
      </body>
    </html>
  )
}
