// src/app/layout.tsx
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { AuthProvider } from '@/contexts/AuthContext';
import { BabyProvider } from '@/contexts/BabyContext';
import { LoggingProvider } from '@/contexts/LoggingContext';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
    title: 'Newborn Tracker',
    description: 'Track your baby\'s feeding, sleep, and milestones',
};

export default function RootLayout({
                                       children,
                                   }: {
    children: React.ReactNode;
}) {
    return (
        <html lang="en">
        <body className={inter.className}>
        <AuthProvider>
            <BabyProvider>
                <LoggingProvider>
                    {children}
                </LoggingProvider>
            </BabyProvider>
        </AuthProvider>
        </body>
        </html>
    );
}