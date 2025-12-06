import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '@/components/providers/auth-provider';
import { Toaster } from '@/components/ui/toaster';

export const metadata: Metadata = {
  title: 'Fanfare',
  description: 'Share moments',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;700&family=Space+Grotesk:wght@700&family=Source+Code+Pro&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-body antialiased bg-zinc-900 flex justify-center items-center min-h-screen">
        <div className="w-full max-w-sm h-[800px] max-h-[90vh] bg-background shadow-2xl rounded-2xl overflow-hidden flex flex-col">
          <AuthProvider>
            {children}
            <Toaster />
          </AuthProvider>
        </div>
      </body>
    </html>
  );
}
