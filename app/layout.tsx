import type React from "react"
import type { Metadata } from "next"
import { GeistSans } from "geist/font/sans"
import { GeistMono } from "geist/font/mono"
import { Analytics } from "@vercel/analytics/next"
import { Toaster } from "@/components/ui/toaster"
import { Suspense } from "react"
import "./globals.css"

export const metadata: Metadata = {
  title: "PropertyFinder - Real Estate Projects",
  description: "Discover the best real estate projects across India with interactive maps and detailed information",
  generator: "v0.app",
  keywords: ["real estate", "property", "projects", "India", "MagicBricks", "apartments", "villas"],
  authors: [{ name: "PropertyFinder Team" }],
  openGraph: {
    title: "PropertyFinder - Real Estate Projects",
    description: "Discover the best real estate projects across India with interactive maps and detailed information",
    type: "website",
    locale: "en_IN",
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className={`font-sans ${GeistSans.variable} ${GeistMono.variable} antialiased`}>
        <Suspense fallback={null}>
          {children}
          <Toaster />
        </Suspense>
        <Analytics />
      </body>
    </html>
  )
}
