import type { Metadata } from 'next';
import './globals.css';
const site = process.env.NEXT_PUBLIC_SITE_URL || 'https://globeniq.com';
export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: { default: 'GLOBENIQ | The world, beyond the headlines', template: '%s | GLOBENIQ' },
  description: 'Independent, clearly sourced perspectives on the stories shaping our world.',
  openGraph: { type: 'website', siteName: 'GLOBENIQ', title: 'GLOBENIQ', description: 'The world, beyond the headlines.' },
  robots: { index: true, follow: true }
};
export default function RootLayout({children}:{children:React.ReactNode}) {
 return <html lang="en"><body>{children}</body></html>;
}
