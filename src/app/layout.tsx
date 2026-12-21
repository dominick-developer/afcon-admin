import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'AFCON PAMOJA 2027 — Admin',
  description: 'Admin dashboard for AFCON PAMOJA 2027',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
