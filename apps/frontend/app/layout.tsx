import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import StoreProvider from '@/lib/redux/provider';
import { Toaster } from '@/components/ui/sonner';
import AuthInit from './providers/AuthInit';
import QueryProvider from './providers/providers';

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
          <QueryProvider>
            <AuthInit>
              <main>{children}</main>
            </AuthInit>
            <Toaster position='top-right' />
          </QueryProvider>
        </StoreProvider>
      </body>
    </html>
  );
}
