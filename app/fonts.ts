import { Hanken_Grotesk, Sansita } from 'next/font/google';
const body = Hanken_Grotesk({ subsets: ['latin'], variable: '--font-body', display: 'swap' });
const display = Sansita({ subsets: ['latin'], weight: '800', variable: '--font-display', display: 'swap' });
export const fonts = `${body.variable} ${display.variable}`;
