import type React from "react"
import type { Metadata } from "next"
import { Geist } from "next/font/google"
import { Manrope } from "next/font/google"
import "./globals.css"
import { CartProvider } from "@/contexts/cart-context"
import { ThemeProvider } from "@/components/theme-provider"
import { AuthProvider } from "@/contexts/AuthContext"
import { Navbar } from "@/components/navbar"

const geist = Geist({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-geist",
})

const manrope = Manrope({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-manrope",
})

export const metadata: Metadata = {
  title: "OneCard Morocco · Gift cards and game credits (demo store)",
  description:
    "A demo store for gift cards and gaming credits with prices in MAD: browse, sign up, check out and track orders. Portfolio project by Ali Benhenia.",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${geist.variable} ${manrope.variable} antialiased`}>
      <body className="font-sans">
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem disableTransitionOnChange>
          <CartProvider>
            <AuthProvider>
              <div className="bg-amber-400 text-black text-center text-xs sm:text-sm px-4 py-2">
                Demo store: create an account and place orders freely. Nothing is charged and no real codes are sent.
              </div>
              <Navbar />
              {children}
            </AuthProvider>
          </CartProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
