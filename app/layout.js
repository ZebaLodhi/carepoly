import "./globals.css";

export const metadata = {
  title: "CarePoly — Childcare Referrals in Northern Virginia, Maryland & DC",
  description: "CarePoly is your guide to daycares and preschools near you. Tell us about your family and we'll do the legwork. Free for families.",
  icons: {
    icon: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 48 48'><path d='M24 43C10 39 5 24 8 8c14 3 19 18 16 35z' fill='%2381B29A'/><path d='M24 43c14-4 19-19 16-35-14 3-19 18-16 35z' fill='%23E07A5F' fill-opacity='.92'/></svg>",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
