import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import ShellLayout from '@/components/ShellLayout';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
});

export const metadata: Metadata = {
  title: 'TradeFlow — SME Import/Export Platform',
  description: 'AI-Powered Business Platform for managing international trade operations.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-slate-50">
        <ShellLayout>{children}</ShellLayout>
      </body>
    </html>
  );
}
