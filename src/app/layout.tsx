import "./globals.css";
import { Inter } from "next/font/google";
import { TableStateProvider } from "@/hooks/useTableState";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <head />
      <body className="min-h-screen bg-axiomBg text-white">
        <TableStateProvider>
          {children}
        </TableStateProvider>
      </body>
    </html>
  );
}
