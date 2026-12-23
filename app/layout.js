import { Fraunces } from "next/font/google";
import "./globals.css";

// Serif for headings, self-hosted by next/font. Exposed as --font-serif.
const fraunces = Fraunces({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});

export const metadata = {
  title: {
    default: "CarePoly — Childcare Referrals Across the US",
    template: "%s — CarePoly",
  },
  description: "CarePoly is a free childcare referral service connecting families with quality daycares and preschools across the United States. Guided by real people, not algorithms.",
  metadataBase: new URL("https://carepoly.vercel.app"),
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "CarePoly",
    title: "CarePoly — Find Childcare Near You",
    description: "Free childcare referral service for families across the United States. We match you with licensed programs that fit your needs.",
    images: [{ url: "/api/og", width: 1200, height: 630, alt: "CarePoly — Free childcare referral service" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "CarePoly — Find Childcare Near You",
    description: "Free childcare referral service for families across the United States.",
    images: ["/api/og"],
  },
  robots: {
    index: true,
    follow: true,
  },
  icons: {
    icon: "/favicon.png",
    apple: "/apple-touch-icon.png",
  },
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'LocalBusiness',
  name: 'CarePoly',
  description: 'Childcare referral and enrollment service connecting families with quality daycares and preschools across the United States.',
  url: 'https://carepoly.vercel.app',
  email: 'hello@carepoly.com',
  areaServed: { '@type': 'Country', name: 'United States' },
  serviceType: 'Childcare Referral Service',
  priceRange: 'Free for families',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={fraunces.variable}>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {children}
      </body>
    </html>
  );
}
