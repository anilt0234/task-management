import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '@/hooks/useAuth';
import { Toaster } from 'react-hot-toast';

export const metadata: Metadata = {
  title: 'TaskFlow — Task Management',
  description: 'A modern task management system',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="noise">
        <AuthProvider>
          {children}
          <Toaster
            position="bottom-right"
            toastOptions={{
              style: {
                background: '#1a1a28',
                color: '#e8e8f0',
                border: '1px solid rgba(108, 99, 255, 0.2)',
                borderRadius: '10px',
                fontFamily: 'var(--font-dm-sans)',
                fontSize: '0.875rem',
              },
              success: {
                iconTheme: { primary: '#00c896', secondary: '#0a0a0f' },
              },
              error: {
                iconTheme: { primary: '#f43f5e', secondary: '#0a0a0f' },
              },
            }}
          />
        </AuthProvider>
      </body>
    </html>
  );
}
