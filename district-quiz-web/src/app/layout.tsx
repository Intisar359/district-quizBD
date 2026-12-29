import type { Metadata } from 'next';
import { Toaster } from 'react-hot-toast';
import PublicLayout from './PublicLayout/Layout';
import './globals.css';

export const metadata: Metadata = {
  title: '64-District Speed Quiz',
  description: 'Click the correct district on the Bangladesh map as fast as you can.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-100 text-slate-900 antialiased">
        <PublicLayout>
          {children}
          <Toaster position="top-center" />
        </PublicLayout>
      </body>
    </html>
  );
}