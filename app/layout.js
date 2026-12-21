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
    default: "CarePoly — Childcare Referrals in Northern Virginia, Maryland & DC",
    template: "%s — CarePoly",
  },
  description: "CarePoly is a free childcare referral service connecting families with quality daycares and preschools in Northern Virginia, Maryland, and Washington, DC. Guided by real people, not algorithms.",
  metadataBase: new URL("https://carepoly.vercel.app"),
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "CarePoly",
    title: "CarePoly — Find Childcare Near You",
    description: "Free childcare referral service for families in Northern Virginia, Maryland, and DC. We match you with licensed programs that fit your needs.",
    images: [{ url: "/api/og", width: 1200, height: 630, alt: "CarePoly — Free childcare referral service" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "CarePoly — Find Childcare Near You",
    description: "Free childcare referral service for families in Northern Virginia, Maryland, and DC.",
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
  description: 'Childcare referral and enrollment service connecting families with quality daycares and preschools in Northern Virginia, Maryland, and Washington, DC.',
  url: 'https://carepoly.vercel.app',
  email: 'hello@carepoly.com',
  areaServed: [
    { '@type': 'State', name: 'Virginia' },
    { '@type': 'State', name: 'Maryland' },
    { '@type': 'AdministrativeArea', name: 'Washington, DC' },
  ],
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
