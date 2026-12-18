
import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Taskboard — Project Management',
  description:
    'A simple and intuitive Kanban board for managing team tasks.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
