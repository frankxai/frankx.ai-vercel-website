import { defaultOpenGraphImages } from '@/lib/seo'
import { Metadata } from 'next';
import { inter, playfairBooks as playfair } from '@/app/fonts'

export const metadata: Metadata = {
  title: {
    template: '%s | FrankX Books',
    default: 'Books | FrankX',
  },
  description:
    'Six books on love, discipline, creativity, self-development, imagination, and manifestation. Read free online or download as PDF.',
  openGraph: {
    images: defaultOpenGraphImages,
    title: 'The FrankX Library',
    description: 'Six books. One voice. No filler.',
    type: 'website',
  },
};

export default function BooksLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className={`${playfair.variable} ${inter.variable}`}>
      {children}
    </div>
  );
}
