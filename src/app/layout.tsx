import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'MAVO AFRICA — Admin',
  description: 'Admin dashboard for MAVO AFRICA',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
