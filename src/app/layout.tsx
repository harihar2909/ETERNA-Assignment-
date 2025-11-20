/**
 * src/app/layout.tsx
 *
 * Sets up the required Next.js structure and wraps the app with the global state provider.
 * This simulates the Redux Provider setup.
 */
import "./globals.css";
import { Inter } from 'next/font/google';
import { TableStateProvider } from '@/hooks/useTableState';

const inter = Inter({ subsets: ['latin'] });

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className='bg-gray-950'>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
      </head>
      <body className={inter.className}>
        {/* Global State Provider for the whole feature */}
        <TableStateProvider>
          {children}
        </TableStateProvider>
      </body>
    </html>
  );
}