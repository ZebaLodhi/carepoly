import "./globals.css";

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
  },
  twitter: {
    card: "summary",
    title: "CarePoly — Find Childcare Near You",
    description: "Free childcare referral service for families in Northern Virginia, Maryland, and DC.",
  },
  robots: {
    index: true,
    follow: true,
  },
  icons: {
    icon: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 48 48'><path d='M24 43C10 39 5 24 8 8c14 3 19 18 16 35z' fill='%2381B29A'/><path d='M24 43c14-4 19-19 16-35-14 3-19 18-16 35z' fill='%23E07A5F' fill-opacity='.92'/></svg>",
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
    <html lang="en">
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
