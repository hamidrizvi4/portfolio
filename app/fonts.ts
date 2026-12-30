/**
 * The two self-hosted faces. Palatino (globals.css) sets the headlines;
 * Instrument Sans is the reading and interface text; JetBrains Mono is for
 * labels, dates, and other metadata.
 */
import localFont from 'next/font/local';

export const sans = localFont({ src: './fonts/InstrumentSans.woff2', weight: '400 700', display: 'swap', variable: '--font-sans' });
export const mono = localFont({ src: './fonts/JetBrainsMono.woff2', weight: '100 800', display: 'swap', variable: '--font-code' });
