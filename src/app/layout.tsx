import type { Metadata, Viewport } from "next"
import { Geist_Mono, Urbanist } from "next/font/google"
import { CrashWatcher } from "@/components/studio/CrashWatcher"
import { ThemeProvider } from "next-themes"
import "./globals.css"

// The studio's own type. Design fonts load on demand, per design.
const brand = Urbanist({ variable: "--font-brand", subsets: ["latin"], display: "swap" })
const code = Geist_Mono({ variable: "--font-code", subsets: ["latin"], display: "swap" })

export const metadata: Metadata = {
  title: "Paperlume — flyers, posts and stories that look designed",
  description:
    "Pick a template, edit every word, colour and font, and export print-ready PDF, PNG, JPG, WebP or SVG at any size. Runs in your browser.",
  applicationName: "Paperlume",
  appleWebApp: { capable: true, title: "Paperlume", statusBarStyle: "black-translucent" },
  formatDetection: { telephone: false },
  icons: { apple: "/icons/apple-touch-icon.png" },
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f4f3ee" },
    { media: "(prefers-color-scheme: dark)", color: "#0e0f11" },
  ],
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${brand.variable} ${code.variable}`} suppressHydrationWarning>
      <head>
        {/* Warm the Google Fonts connection; each design font is fetched only when used. */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          <CrashWatcher />
          {children}
        </ThemeProvider>
      </body>
    </html>
  )
}
