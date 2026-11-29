import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Internasional Business Community (IBC) — Bisnis Tersistem & Free Mentoring',
  description:
    'Bangun bisnis yang terarah, tersistem, mudah diduplikasi, sangat minim risiko, dan dibimbing lewat Free Sesi Mentoring bersama IBC & Enagic.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@1,600;1,700&family=DM+Sans:wght@400;500;700&family=Manrope:wght@700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
