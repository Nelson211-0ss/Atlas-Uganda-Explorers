import { notFound } from 'next/navigation';
// Sends every unknown address to this section's not-found page, because the site and the dashboard have separate layouts.
export default function Missing() { notFound(); }
