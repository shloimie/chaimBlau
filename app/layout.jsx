import './globals.css';

export const metadata = {
  title: 'ShopSmart | Price Comparison',
  description:
    'Compare prices across top U.S. retailers with a single search. Plug in live APIs to go beyond the demo.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
