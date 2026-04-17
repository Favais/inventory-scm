import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import StoreProvider from '@/lib/redux/provider';
import { Toaster } from '@/components/ui/sonner';
import AuthInit from './AuthInit';

const inter = Inter({
  variable: '--font-inter',
});

export const metadata: Metadata = {
  title: 'Ventri',
  description: 'Organise your inventory',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang='en'>
      <body className={`${inter.className} antialiased`}>
        <StoreProvider>
          <AuthInit>
            <main>{children}</main>
          </AuthInit>
          <Toaster position='top-right' />
        </StoreProvider>
      </body>
    </html>
  );
}
