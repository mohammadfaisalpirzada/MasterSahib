import type { Metadata, Viewport } from 'next';
import AudioConverterClient from './AudioConverterClient';

export const metadata: Metadata = {
  title: 'Audio Format Converter (WhatsApp OPUS to MP3, WAV, OGG) | The Master Store',
  description:
    'Convert WhatsApp voice notes (OPUS, OGG, M4A, AAC) and other audio files to MP3, WAV, OGG, or AIFF right in your browser. Fast, free, and 100% private.',
  alternates: { canonical: '/the-master-store/audio-converter' },
  icons: {
    icon: [
      { url: '/images/tms-icon-48.png', sizes: '48x48', type: 'image/png' },
      { url: '/images/tms-icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: { url: '/images/tms-apple-icon.png', sizes: '180x180' },
  },
  openGraph: {
    title: 'Audio Format Converter | The Master Store',
    description:
      'Convert WhatsApp audio (OPUS, OGG, M4A) and other audio files to MP3, WAV, OGG, or AIFF instantly in your browser.',
    url: '/the-master-store/audio-converter',
    type: 'website',
    images: [{ url: '/images/the-master-store-banner.jpg', width: 1024, height: 572, alt: 'The Master Store Audio Converter' }],
  },
};

export const viewport: Viewport = { themeColor: '#0A1128' };

export default function AudioConverterPage() {
  return <AudioConverterClient />;
}
