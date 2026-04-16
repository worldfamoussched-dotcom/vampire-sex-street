import type { Metadata } from 'next';
import { Anton, Space_Mono } from 'next/font/google';
import './globals.css';

const bigShoulders = Anton({
  subsets: ['latin'],
  weight: ['400'],
  variable: '--font-big-shoulders',
});

const spaceMono = Space_Mono({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-space-mono',
});

export const metadata: Metadata = {
  title: 'VAMPIRE SEX',
  description: 'Official Merch & Music Website',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${bigShoulders.variable} ${spaceMono.variable}`}>
      <body suppressHydrationWarning className="bg-[#E8DCC8] text-[#1A1612] font-mono uppercase antialiased selection:bg-[#4A7C3F] selection:text-[#F2EDE4]">
        {/* Global Green Border Frame */}
        <div className="fixed inset-[10px] border-[1.5px] border-[#4A7C3F] pointer-events-none z-50"></div>
        {children}
      </body>
    </html>
  );
}
