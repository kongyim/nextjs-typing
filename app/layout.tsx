import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Typing Journey',
  description: 'Frontend-only typing game with step-by-step lessons'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
