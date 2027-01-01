import type { Metadata, Viewport } from 'next';
import { fonts } from '@/app/fonts';
import { Gate } from '@/components/admin/gate';
import './admin.css';

export const metadata: Metadata = { title: 'Dashboard | Atlas Uganda Explorers', robots: { index: false, follow: false }, icons: { icon: '/favicon.png' } };
export const viewport: Viewport = { themeColor: '#3a211d', viewportFit: 'cover' };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en" className={fonts}><body><Gate>{children}</Gate></body></html>;
}
