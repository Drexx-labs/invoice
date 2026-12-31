import './globals.css';
import { ToastProvider } from '@/components/Toast';
import PwaGestures from '@/components/PwaGestures';

export const metadata = {
  title: 'Drexx Invoice',
  description: 'Create, send and track invoices in one place.',
  icons: { icon: '/logo.png', apple: '/apple-icon.png' },
  appleWebApp: { capable: true, title: 'Invoice' },
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#e9f6ee',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-dvh">
        <ToastProvider>{children}</ToastProvider>
        <PwaGestures />
      </body>
    </html>
  );
}
