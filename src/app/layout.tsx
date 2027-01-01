import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Mavo Africa | Admin',
  description: 'Mavo Africa administration portal, owned and operated by MAVO AFRICA LIMITED.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
