import type { Metadata } from 'next';
import { DM_Sans } from 'next/font/google';
import './globals.css';

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['300', '400', '500', '700', '900'],
  variable: '--font-dm-sans',
});

export const metadata: Metadata = {
  title: 'SG Forum — Education Pathways Discussion',
  description: 'AI-powered education forum simulating diverse perspectives on Singapore polytechnic and career pathways',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${dmSans.variable} font-sans antialiased`}>{children}</body>
    </html>
  );
}
