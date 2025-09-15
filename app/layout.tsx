import type { Metadata } from "next"
import type React from "react"
import { Suspense } from "react"
import { Toaster } from "@/components/ui/toaster"
import "./globals.css"

// ✅ Import Inter font from Google Fonts
import { Inter } from "next/font/google"

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter", // this makes it available as a CSS variable
})

export const metadata: Metadata = {
  title: "PropertyFinder - Real Estate Projects",
  description: "Discover the best real estate projects across India with interactive maps and detailed information",
  generator: "v0.app",
  keywords: [
    "real estate",
    "property",
    "projects",
    "India",
    "MagicBricks",
    "apartments",
    "villas",
  ],
  authors: [{ name: "PropertyFinder Team" }],
  openGraph: {
    title: "PropertyFinder - Real Estate Projects",
    description:
      "Discover the best real estate projects across India with interactive maps and detailed information",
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
      <body className={`${inter.variable} font-sans antialiased`}>
        <Suspense fallback={null}>
          {children}
          <Toaster />
        </Suspense>
      </body>
    </html>
  )
}
